# FDD: Sistema de Webhooks de Notificação de Pedidos

## Contexto e motivação técnica

O OMS hoje exige polling em `GET /orders` para observar mudanças de status. A feature criará uma integração outbound sem acoplar chamadas externas à transação de pedido.

## Objetivos técnicos

- Criar eventos dentro da transação de mudança de status.
- Entregar em operação normal abaixo de 10 segundos.
- Processar em worker separado.
- Aplicar timeout, retry, DLQ e replay administrativo.
- Assinar payload e suportar deduplicação pelo receptor.

## Escopo e exclusões

Incluído: cadastro, edição, remoção e listagem de endpoints; filtros por status; outbox; worker; retry; DLQ; histórico de entregas; replay ADMIN; HMAC-SHA256 e HTTPS.

Excluído: e-mail, dashboard visual, ordering global, rate limiting por cliente nesta fase e arquivamento automático da outbox.

Regra da máquina de estados vigente: um pedido em `SHIPPED` pode mudar para `DELIVERED` ou `CANCELLED`. Portanto, `SHIPPED` -> `CANCELLED` gera o mesmo evento `order.status_changed`, com `from_status: "SHIPPED"` e `to_status: "CANCELLED"`.

## Integração com o sistema existente

- [`src/modules/orders/order.service.ts`](../src/modules/orders/order.service.ts): estender `changeStatus` para criar eventos dentro da mesma transação Prisma que atualiza pedido, estoque e histórico.
- [`src/modules/orders/order.status.ts`](../src/modules/orders/order.status.ts): reutilizar `canTransition` e os enums `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED` e `CANCELLED`.
- [`prisma/schema.prisma`](../prisma/schema.prisma): adicionar os modelos de endpoint, outbox, entrega e DLQ, com índices por status e `created_at`.
- [`src/app.ts`](../src/app.ts): registrar os controllers do novo módulo no padrão já usado pelos domínios existentes.
- [`src/routes/index.ts`](../src/routes/index.ts): adicionar os routers de `/webhooks` e `/admin/webhooks` em `/api/v1`.
- [`src/middlewares/auth.middleware.ts`](../src/middlewares/auth.middleware.ts): reutilizar `authenticate` e `requireRole('ADMIN')` no replay.
- [`src/middlewares/error.middleware.ts`](../src/middlewares/error.middleware.ts): serializar os novos erros `WEBHOOK_*` pela classe `AppError`.
- [`src/shared/errors/app-error.ts`](../src/shared/errors/app-error.ts): estender `AppError` ou utilizar seus recursos sem alterar o contrato central de erros.
- [`src/shared/logger/index.ts`](../src/shared/logger/index.ts): reutilizar Pino e manter secrets, authorization e tokens fora dos logs.
- [`src/config/database.ts`](../src/config/database.ts): o worker deverá criar uma nova instância de `PrismaClient` usando a mesma `DATABASE_URL`.
- [`src/server.ts`](../src/server.ts): servir como referência para bootstrap separado; o worker terá entry-point próprio em `src/worker.ts`.

## Modelo de dados proposto

- `WebhookEndpoint`: `id`, `customerId`, `url`, `secret`, `active`, `statuses`, `createdAt`, `updatedAt`.
- `WebhookOutbox`: `id`, `eventId`, `customerId`, `orderId`, `eventType`, `payload`, `status`, `attemptCount`, `nextAttemptAt`, `createdAt`, `processedAt`.
- `WebhookDelivery`: `id`, `outboxId`, `endpointId`, `status`, `attemptNumber`, `httpStatus`, `responseBody`, `responseTimeMs`, `attemptedAt`.
- `WebhookDeadLetter`: `id`, `outboxId`, `payload`, `reason`, `failedAt`.

## Fluxo detalhado: criação na outbox

1. `changeStatus` inicia a transação Prisma.
2. Valida estado e transição.
3. Ajusta estoque quando aplicável.
4. Atualiza `Order.status`.
5. Insere `OrderStatusHistory`.
6. Busca endpoints ativos do customer que incluem o status destino.
7. Insere uma linha por endpoint elegível, com UUID `eventId`.
8. Faz commit da transação.

Qualquer falha na outbox causa rollback da transação completa.

A transição `SHIPPED` → `CANCELLED` também gera evento de mudança de status no outbox.

Payload JSON:

```json
{
  "event_id": "6f5a7a12-7f1d-4e87-bc2c-123456789abc",
  "event_type": "order.status_changed",
  "timestamp": "2026-11-28T15:44:24.578-03:00",
  "order_id": "3c2d...",
  "order_number": "ORD-000123",
  "from_status": "PAID",
  "to_status": "SHIPPED",
  "customer_id": "1a2b...",
  "total_cents": 25990
}
```

Não incluirá `items`. Payload acima de 64 KB será rejeitado.

## Fluxo detalhado: worker

1. `src/worker.ts` cria seu próprio `PrismaClient`.
2. A cada 2 segundos busca registros pendentes mais antigos em lote pequeno.
3. Marca como `processing`.
4. Monta headers e chama HTTPS com timeout de 10 segundos.
5. Resposta 2xx: registra sucesso e marca entregue.
6. Falha ou timeout: incrementa tentativas e agenda retry.
7. Última falha: move para `WebhookDeadLetter`.

## Retry e DLQ

Backoff decidido: `1 minuto, 5 minutos, 30 minutos, 2 horas, 12 horas`. Total: cinco tentativas. O último status falho gera entrada na DLQ. A implementação deve registrar a sequência exata em configuração central antes de executar os ciclos.

| Situação | Comportamento |
|---|---|
| Timeout ou falha HTTP | Retry com backoff |
| Resposta 2xx | Entrega concluída |
| Resposta não 2xx | Falha da entrega |
| Quinta falha | Mover para DLQ |

## Contratos públicos

Todos os endpoints exigem JWT, exceto quando indicado.

### Criar webhook

`POST /api/v1/webhooks`

Request:

```json
{
  "customer_id": "1a2b3c4d-...",
  "url": "https://cliente.example.com/webhooks/orders",
  "statuses": ["SHIPPED", "DELIVERED"]
}
```

Response `201 Created`:

```json
{
  "id": "4b1c...",
  "customer_id": "1a2b3c4d-...",
  "url": "https://cliente.example.com/webhooks/orders",
  "statuses": ["SHIPPED", "DELIVERED"],
  "secret": "secret-gerada-pela-api",
  "active": true
}
```

### Listar webhooks

`GET /api/v1/webhooks?customer_id=<uuid>`

Response `200 OK`:

```json
{
  "items": [
    {
      "id": "4b1c...",
      "customer_id": "1a2b3c4d-...",
      "url": "https://cliente.example.com/webhooks/orders",
      "statuses": ["SHIPPED", "DELIVERED"],
      "active": true
    }
  ],
  "total": 1
}
```

### Editar webhook

`PATCH /api/v1/webhooks/:id`

Request:

```json
{
  "url": "https://cliente.example.com/webhooks/v2/orders",
  "statuses": ["DELIVERED"],
  "active": false
}
```

Response `200 OK`:

```json
{
  "id": "4b1c...",
  "url": "https://cliente.example.com/webhooks/v2/orders",
  "statuses": ["DELIVERED"],
  "active": false
}
```

### Remover webhook

`DELETE /api/v1/webhooks/:id`

Response `204 No Content`.

### Consultar entregas

`GET /api/v1/webhooks/:id/deliveries`

Response `200 OK`:

```json
{
  "items": [
    {
      "id": "9d02...",
      "event_id": "6f5a7a12-...",
      "status": "DELIVERED",
      "attempt_number": 1,
      "http_status": 204,
      "response_time_ms": 145,
      "attempted_at": "2026-11-28T15:44:25.000Z"
    }
  ],
  "total": 1
}
```

### Replay da DLQ

`POST /api/v1/admin/webhooks/dead-letter/:id/replay`

Exige role `ADMIN`.

Response `202 Accepted`:

```json
{
  "dead_letter_id": "bb31...",
  "event_id": "6f5a7a12-...",
  "status": "pending"
}
```

## Contrato com o receptor

Headers:

- `Content-Type: application/json`
- `X-Event-Id`
- `X-Signature`
- `X-Timestamp`
- `X-Webhook-Id`

Assinatura: HMAC-SHA256 do corpo usando a secret daquele endpoint.

## Matriz de erros

| Código | HTTP | Quando ocorre |
|---|---:|---|
| `WEBHOOK_NOT_FOUND` | 404 | Endpoint inexistente |
| `WEBHOOK_INVALID_URL` | 400 | URL inválida ou não HTTPS |
| `WEBHOOK_SECRET_REQUIRED` | 400 | Secret necessária ausente |
| `WEBHOOK_INACTIVE` | 409 | Operação sobre endpoint inativo |
| `WEBHOOK_CUSTOMER_NOT_FOUND` | 404 | customer_id inexistente |
| `WEBHOOK_PAYLOAD_TOO_LARGE` | 422 | Payload acima de 64 KB |
| `WEBHOOK_DELIVERY_TIMEOUT` | Interno | Timeout de 10 segundos |
| `WEBHOOK_DELIVERY_FAILED` | Interno | Resposta não 2xx |
| `WEBHOOK_DLQ_NOT_FOUND` | 404 | ID da DLQ inexistente |

## Estratégias de resiliência

- Timeout HTTP de 10 segundos.
- Polling de 2 segundos.
- Backoff 1m/5m/30m/2h/12h.
- Cinco tentativas.
- DLQ após falhas permanentes.
- Batches pequenos.
- Unbounded retries não permitido.
- Payload máximo de 64 KB.

## Observabilidade

Métricas:

- `webhook_outbox_pending_total`
- `webhook_deliveries_total`
- `webhook_delivery_duration_seconds`
- `webhook_retry_total`
- `webhook_dlq_total`
- `webhook_outbox_oldest_pending_seconds`

Logs Pino devem incluir `event_id`, `endpoint_id`, `customer_id`, `order_id`, `attempt_number`, `http_status`, `duration_ms` e resultado. Nunca registrar secret, authorization ou token.

Tracing:

- Correlacionar status da order com `event_id`.
- Criar span para o POST do worker.
- Registrar endpoint, status HTTP e duração.

## Dependências e compatibilidade

- Node.js >=20.
- Express, Prisma, Zod, Pino, UUID e JWT já presentes em `package.json`.
- MySQL via Prisma.
- HTTPS obrigatório no receptor.
- API em `/api/v1`.

## Critérios de aceite técnicos

- Status commitado gera outbox apenas para endpoints elegíveis.
- Falha na outbox reverte a transação.
- Entrega normal ocorre em menos de 10 segundos.
- Timeout gera retry.
- Quinta falha gera DLQ.
- Replay exige role ADMIN.
- HMAC usa secret por endpoint.
- Payload acima de 64 KB não é enviado.
- Worker roda em processo separado.

## Riscos e mitigação

- Backlog: medir idade da outbox mais antiga.
- Secret vazada: rotação com 24 horas de coexistência.
- Duplicatas: deduplicação por `X-Event-Id`.
- DLQ sem operação: replay administrativo e auditoria.
- Escala: single-worker nesta fase.
