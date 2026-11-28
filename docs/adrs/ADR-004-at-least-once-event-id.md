# ADR-004: Entrega at-least-once com X-Event-Id

- Status: Aceita
- Data: 2026-11-28

## Contexto

Retries podem resultar em duas entregas do mesmo evento quando o cliente recebe o payload mas a aplicação não recebe ou não interpreta corretamente a resposta HTTP. Ao mesmo tempo, garantir exactly-once entre dois sistemas requer coordenação além do desenho desta fase.

## Decisão

Adotar entrega at-least-once. Cada evento da outbox terá um UUID persistido como `event_id`, enviado no header `X-Event-Id`. O cliente é responsável por deduplicar eventos usando esse identificador.

## Alternativas Consideradas

- **Exactly-once distribuído:** descartado por exigir coordenação transacional entre a aplicação e o receptor e por aumentar significativamente a complexidade.
- **Retry sem identificador estável:** descartado porque o cliente não conseguiria distinguir a repetição de uma entrega nova.

## Consequências

### Positivas

- Permite replay seguro após falha ou timeout sem perder o evento.
- Distingue reentrega de evento novo por meio do mesmo identificador.
- Alinha o comportamento a padrões comuns de mercado citados na reunião.

### Negativas

- Duplicatas podem ocorrer e precisam ser tratadas pelo cliente.
- A aplicação não garante exatamente uma entrega aos sistemas receptores.
- É necessário documentar claramente o protocolo de deduplicação.

## Rastreabilidade

- `[09:24] Diego` até `[09:26] Larissa`
- `[09:43] Diego` até `[09:45] Diego`
