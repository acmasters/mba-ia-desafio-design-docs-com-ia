# ADR-001: Outbox no MySQL

- Status: Aceita
- Data: 2026-11-28

## Contexto

O método `changeStatus` atualiza o pedido, registra o histórico e altera estoque dentro de uma única transação. Uma chamada HTTP síncrona dentro dessa transação bloquearia o processo durante a resposta do cliente e poderia fazer a alteração de status depender da disponibilidade de um sistema externo. A reunião decidiu que o disparo de webhooks deve ser desacoplado da transação principal.

O projeto já usa MySQL como banco principal via Prisma e não possui mecanismo de filas ou eventos em produção.

## Decisão

Adotar o padrão Transactional Outbox em MySQL. Dentro da mesma transação de mudança de status, o serviço registrará um evento em uma tabela de outbox. Um worker separado consumirá os registros pendentes e enviará as notificações.

O rollback da transação principal também desfará a inserção na outbox. Uma inserção bem-sucedida na outbox será o registro durável de que o evento precisa ser entregue.

## Alternativas Consideradas

- **HTTP síncrono em `OrderService.changeStatus`:** descartado porque aumenta latência e acoplamento, além de tornar a mudança de status dependente da disponibilidade do cliente.
- **Redis Streams:** descartado porque exigiria nova infraestrutura de cluster Redis para resolver um problema que o MySQL existente já atende.

## Consequências

### Positivas

- Mantém consistência entre alteração de status e criação do evento.
- Evita bloquear a transação de pedido por chamadas externas.
- Reutiliza o banco MySQL e a stack existente.

### Negativas

- Introduz uma tabela adicional e lógica de polling.
- Pode haver latência até o próximo ciclo do worker.
- Exige operação e limpeza das linhas já entregues.

## Rastreabilidade

- `[09:03] Larissa`, `[09:04] Bruno`, `[09:06] Diego`, `[09:07] Larissa`
- `[09:40] Bruno`, `[09:41] Diego`
- `src/modules/orders/order.service.ts`
- `prisma/schema.prisma`
