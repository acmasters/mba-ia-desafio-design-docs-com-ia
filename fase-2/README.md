# Fase 2 - Mudança conhecida da máquina de estados

Este changeset adiciona a transição `SHIPPED -> CANCELLED` e mantém o reabastecimento de estoque associado ao cancelamento.

Aplicação:

```bash
git apply fase-2/order-status-change.patch
```
