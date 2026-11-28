# ADR-005: Worker separado em polling

- Status: Aceita
- Data: 2026-11-28

## Contexto

O MySQL não oferece um listener externo equivalente ao NOTIFY/LISTEN. A entrega deve ocorrer em processo separado para sobreviver a reinícios da API. A equipe precisa atender latência abaixo de 10 segundos sem introduzir uma fila externa.

## Decisão

Criar um entry-point `src/worker.ts`, executado pelo script `npm run worker`, em processo distinto da API. O worker consultará a outbox a cada 2 segundos, buscará registros pendentes mais antigos em lote pequeno e processará entregas sequencialmente enquanto existir uma única instância.

O worker usará `DATABASE_URL` e terá uma nova instância de `PrismaClient`, adequada ao processo Node separado.

## Alternativas Consideradas

- **Worker dentro da API:** descartado porque reinício da API poderia interromper o processo e porque acoplaria a entrega ao ciclo de vida da API.
- **Triggers ou mecanismos improvisados no banco:** descartados porque MySQL triggers não notificam processos externos e exigiriam solução artificial.
- **Fila externa:** descartada por exigir infraestrutura adicional e superar a necessidade atual.

## Consequências

### Positivas

- O ciclo de polling de 2 segundos atende o requisito de entrega abaixo de 10 segundos.
- Separa o ciclo de vida da entrega do servidor HTTP.
- Reutiliza a mesma base de dados e stack.

### Negativas

- Um único worker é assumido para preservar ordem por pedido.
- Escalar com múltiplos workers pode quebrar a ordem implícita e exige particionamento futuro.
- Linhas entregues podem crescer até serem arquivadas fora do escopo desta fase.

## Rastreabilidade

- `[09:08] Diego`, `[09:09] Diego` até `[09:13] Larissa`
- `src/server.ts`
- `src/config/database.ts`
- `package.json`
