# RFC: Sistema de Webhooks de Notificação de Pedidos

## Metadados

- Autor: equipe técnica do OMS
- Status: Em revisão
- Data: 28/11/2026
- Revisores: Larissa (Tech Lead), Marcos (Product Manager), Bruno (Engenheiro Pleno), Diego (Engenheiro Sênior), Sofia (Engenheira de Segurança)

## TL;DR

Propomos registrar eventos de mudança de status em uma outbox MySQL dentro da mesma transação que altera o pedido. Um processo separado `src/worker.ts`, em polling a cada 2 segundos, entregará payloads HTTPS aos endpoints configurados pelos clientes e aplicará retry limitado com DLQ. Os eventos terão HMAC-SHA256 por endpoint e `X-Event-Id` UUID para deduplicação no receptor.

## Contexto e problema

Os clientes B2B consultam `GET /orders` repetidamente para descobrir alterações. Três clientes solicitaram notificações próximas de tempo real, com prazo considerado aceitável abaixo de 10 segundos. Uma chamada HTTP síncrona dentro da transação de status poderia bloquear ou reverter operações por indisponibilidade do cliente externo.

## Proposta técnica

1. Criar um módulo de webhooks no padrão modular existente.
2. Inserir eventos elegíveis na outbox MySQL na mesma transação de `changeStatus`.
3. Executar um worker em processo separado e polling de 2 segundos.
4. Assinar mensagens com HMAC-SHA256 e secret exclusiva por endpoint.
5. Entregar com semântica at-least-once e identificador estável `X-Event-Id`.
6. Repetir falhas temporariamente e mover falhas permanentes para DLQ.

Os detalhes operacionais ficam no [FDD](FDD.md). Decisões fechadas estão nos [ADRs](adrs/README.md).

## Alternativas consideradas

- **HTTP síncrono em `OrderService.changeStatus`:** descartado por bloquear a transação de pedido e acoplar o OMS à latência e disponibilidade de sistemas externos. Trade-off: implementação direta, porém indisponibilidade do receptor afetaria operações internas.
- **Redis Streams:** descartado por exigir infraestrutura adicional e ser overengineering para o time e volume atuais. Trade-off: mensageria dedicada, mas com custo operacional maior.
- **Triggers/notificação nativa do MySQL:** descartado porque o banco não oferece listener externo e o trigger só executa SQL. Trade-off: menor polling, mas integração artificial e acoplamento ao banco.

## Questões em aberto

- Rate limiting por cliente: observar e decidir depois, não implementado nesta fase.
- Retenção e limpeza da outbox: só o arquivamento futuro foi citado.
- Escala do worker: preservar single-worker; particionamento por `order_id` ou locks ficam para o futuro.
- Retenção detalhada da DLQ e alertas operacionais: replay existe, mas automação não foi decidida.

## Impacto e riscos

- Banco: novas tabelas para endpoints, outbox, entregas e DLQ.
- Operação: novo processo separado que deve permanecer ativo.
- Segurança: URLs HTTPS, secret por endpoint e rotação.
- Consistência: at-least-once pode produzir duplicatas.
- Disponibilidade: falhas prolongadas levam eventos à DLQ após a política definida.

## Decisões relacionadas

- [ADR-001 - Outbox no MySQL](adrs/ADR-001-outbox-no-mysql.md)
- [ADR-002 - Retry e DLQ](adrs/ADR-002-retry-backoff-dlq.md)
- [ADR-003 - HMAC por endpoint](adrs/ADR-003-hmac-segundo-endpoint.md)
- [ADR-004 - At-least-once](adrs/ADR-004-at-least-once-event-id.md)
- [ADR-005 - Worker separado](adrs/ADR-005-worker-polling-separado.md)
- [ADR-006 - Padrões existentes](adrs/ADR-006-reuso-padroes-projeto.md)
