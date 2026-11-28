# PRD: Sistema de Webhooks de Notificação de Pedidos

## Resumo e contexto

O OMS notificará clientes B2B quando o status de seus pedidos mudar. A feature resolve o polling periódico feito por clientes contra `GET /orders` e permite entrega outbound próxima de tempo real.

## Problema e motivação

Atlas Comercial, MaxDistribuição e Nova Cargo precisam acompanhar mudanças de status. Hoje fazem requisições repetidas, tornando a integração lenta e custosa. Clientes consideraram aceitável qualquer entrega abaixo de 10 segundos.

## Público-alvo e cenários de uso

- Operações de clientes B2B que precisam atualizar sistemas próprios após mudança de pedido.
- Usuários autenticados da plataforma que cadastram webhooks e consultam entregas.
- Administradores que reprocessam notificações da DLQ.

Exemplos:

- Receber quando um pedido muda de `PAID` para `PROCESSING`.
- Receber somente `SHIPPED` e `DELIVERED`.
- Identificar uma reentrega por `X-Event-Id`.
- Investigar uma entrega falha e solicitar replay autorizado.

## Objetivos e métricas de sucesso

| Objetivo | Métrica | Meta |
|---|---|---|
| Aproximar entrega de tempo real | Tempo entre commit da alteração e entrega | Inferior a 10 segundos na operação normal |
| Eliminar dependência de polling | Clientes utilizando notificações outbound | Cobertura dos três clientes solicitantes |
| Preservar eventos durante indisponibilidade | Perda de evento após commit | Zero eventos perdidos por indisponibilidade externa |
| Limitar falhas permanentes | Tentativas antes da DLQ | Cinco tentativas |
| Garantir autenticidade | Assinaturas válidas | HMAC-SHA256 por endpoint |

## Escopo

### Incluído

- Cadastro de webhook com URL, customer e status inscritos.
- Secret gerada pela aplicação e devolvida na criação.
- Rotação de secret com período paralelo de 24 horas.
- Entrega HTTPS com payload JSON.
- Worker separado com polling de 2 segundos.
- Retry, backoff, timeout e DLQ.
- Histórico das últimas entregas.
- Replay manual por role ADMIN.
- Filtros por status no momento da criação da outbox.

### Fora de escopo

- Notificação por e-mail quando o cliente falha três vezes.
- Dashboard visual para clientes.
- Ordering global entre pedidos.
- Rate limiting por cliente nesta fase.
- Arquivamento automático da outbox.
- Entrega exactly-once.

## Requisitos funcionais

| ID | Requisito |
|---|---|
| RF-01 | Criar webhook para um customer com URL, secret e lista de status |
| RF-02 | Listar webhooks de um customer |
| RF-03 | Editar URL, status inscritos e estado ativo |
| RF-04 | Remover webhook |
| RF-05 | Gerar secret exclusiva por endpoint |
| RF-06 | Rotacionar secret com validade paralela da anterior por 24 horas |
| RF-07 | Rejeitar URL HTTP e aceitar somente HTTPS |
| RF-08 | Inserir evento na outbox na mesma transação de mudança de status |
| RF-09 | Filtrar eventos na inserção conforme status inscritos |
| RF-10 | Processar a outbox em worker separado |
| RF-11 | Entregar JSON com `event_id`, tipo, timestamp, pedido e customer |
| RF-12 | Incluir `X-Event-Id`, `X-Signature`, `X-Timestamp` e `X-Webhook-Id` |
| RF-13 | Repetir entrega com backoff limitado |
| RF-14 | Registrar falhas permanentes em DLQ separada |
| RF-15 | Permitir replay pela DLQ somente para ADMIN |
| RF-16 | Consultar histórico de entregas por webhook |
| RF-17 | Limitar payload a 64 KB |
| RF-18 | Permitir que o cliente deduplique reentregas por `X-Event-Id` |

## Requisitos não funcionais

- Latência normal abaixo de 10 segundos.
- Timeout de entrega de 10 segundos.
- Polling a cada 2 segundos.
- HMAC-SHA256 sobre o corpo.
- Secret única por endpoint.
- TLS obrigatório.
- Backoff e cinco tentativas.
- Processamento em lote pequeno.
- Logs Pino sem secrets ou tokens.
- Reuso dos padrões JWT, Zod, AppError e módulos existentes.
- Ordem por `order_id` preservada enquanto houver single-worker.

## Decisões e trade-offs principais

- Outbox em MySQL elimina dependencia de Redis, mas requer worker e limpeza futura.
- Polling atende latência, mas introduz até 2 segundos de atraso em condições normais.
- At-least-once garante recuperação de falha com duplicatas possíveis.
- Retry limitado evita backlog infinito, mas eventos vão à DLQ após janela definida.
- Secret por endpoint aumenta isolamento, mas exige rotacao e armazenamento seguro.

## Dependências

- Aplicação atual Node.js/TypeScript, Express, Prisma e MySQL.
- Máquina de estados de pedidos e `changeStatus`.
- Autenticação JWT e `requireRole`.
- Middleware Zod e classes `AppError`.
- Logger Pino.
- Instância separada do worker.

## Riscos e mitigação

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Cliente externo indisponível por longo período | Média | Médio: backlog e DLQ | Backoff limitado, timeout e replay administrativo |
| Vazamento de secret | Baixa | Alto: envio autenticado por terceiro | Secret por endpoint, rotação, grace period de 24h e redaction |
| Acúmulo de eventos na outbox | Média | Médio: latência e crescimento da base | Polling, lote pequeno e métricas da idade da fila |
| Duplicatas entregues | Média | Médio: processamento duplicado no cliente | `X-Event-Id` estável e instrução de deduplicação |
| Paralelização quebrar ordering | Baixa nesta fase | Médio | Manter single-worker até decisão futura de particionamento |
| Payload acima do limite | Baixa | Médio: evento não entregue | Limite de 64 KB e erro explícito |

## Critérios de aceitação

- Cadastrar, editar, listar e remover webhook autenticado.
- Rejeitar HTTP e URLs inválidas.
- Mudança de status gera evento apenas para filtros compatíveis.
- Commit cria evento na outbox sem executar HTTP síncrono.
- Worker entrega dentro da janela normal de 10 segundos.
- Timeout gera retry.
- Cinco falhas levam à DLQ.
- Replay é permitido apenas por ADMIN e gera auditoria.
- Entregas mostram histórico, status, resposta e tempo.
- Reentrega usa o mesmo `X-Event-Id`.

## Estratégia de testes e validação

- Testes unitários para validação Zod, filtros por status e assinatura HMAC.
- Testes de transação simulando falha na outbox para confirmar rollback.
- Testes do worker com receptor HTTP lento, fora do ar e retornando 2xx.
- Testes de timeout, backoff, quinta falha e replay.
- Testes de autorização do replay com roles ADMIN e OPERATOR.
- Testes de contrato dos seis endpoints HTTP.
- Testes ponta a ponta com mudança real de status e receptor de teste.
