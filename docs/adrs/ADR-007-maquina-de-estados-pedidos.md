# ADR-007: Transição SHIPPED para CANCELLED

- Status: Aceita
- Data: 2026-11-28

## Contexto

A máquina de estados existente limita os estados seguintes de cada pedido. Antes da mudança da fase 2, `SHIPPED` admitia somente `DELIVERED`; após a mudança, também admite `CANCELLED`.

O código foi atualizado para permitir o cancelamento de pedidos já enviados. O estoque deve ser reabastecido quando essa transição ocorrer.

## Decisão

Permitir a transição `SHIPPED -> CANCELLED` em `src/modules/orders/order.status.ts`.

Manter a validação e o fluxo transacional de `OrderService.changeStatus`: validar a transição, reabastecer estoque na nova transição e registrar status anterior e status novo.

## Alternativas Consideradas

- **Não permitir cancelamento após envio:** alternativa descartada para permitir operação administrativa de pedidos enviados que precisam ser cancelados.
- **Permitir diretamente sem reabastecimento:** descartada porque estoque debitado em `PENDING -> PAID` precisa ser devolvido em cancelamentos válidos.

## Consequências

### Positivas

- Pedido enviado pode ser cancelado de forma validada.
- Estoque é restituído pela regra existente de cancelamento.
- A mudança usa a máquina de estados já centralizada no projeto.

### Negativas

- Novos testes são necessários para garantir reabastecimento e histórico.
- Clientes podem receber um evento `SHIPPED -> CANCELLED`.

## Rastreabilidade

- `[09:43] Diego` — formato do evento de mudança de status
- `src/modules/orders/order.status.ts`
- `src/modules/orders/order.service.ts`
