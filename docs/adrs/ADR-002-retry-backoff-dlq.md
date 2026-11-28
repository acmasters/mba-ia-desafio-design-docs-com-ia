# ADR-002: Retry com backoff exponencial e DLQ

- Status: Aceita
- Data: 2026-11-28

## Contexto

Um endpoint cliente pode ficar temporariamente indisponível. A entrega não pode voltar a bloquear a API nem ficar pendurada indefinidamente. A equipe precisa de uma política limitada de tentativas e de uma forma operacional de investigar falhas permanentes.

## Decisão

Cada entrega falha terá cinco tentativas no total, após a primeira tentativa: os intervalos entre tentativas serão 1 minuto, 5 minutos, 30 minutos, 2 horas e 12 horas. O timeout de cada chamada HTTP será de 10 segundos.

Após a última tentativa, a entrega será movida para uma tabela `webhook_dead_letter` separada da outbox principal. O reprocessamento ocorrerá manualmente por endpoint administrativo.

## Alternativas Consideradas

- **Três tentativas:** descartada por cobrir pouco tempo de indisponibilidade; um cliente em manutenção poderia ser descartado em cerca de 30 minutos.
- **Retry indefinido:** descartado porque deixaria eventos pendentes sem limite, dificultando a operação e mantendo recursos ocupados indefinidamente.
- **Marcar como `failed` somente na outbox:** descartado em favor de uma DLQ separada, que mantém a outbox limpa e preserva payload, motivo e timestamp para evidência e replay.

## Consequências

### Positivas

- Contém a carga causada por clientes indisponíveis.
- Cobre uma janela operacional de indisponibilidade próxima de 15 horas.
- Separa falhas permanentes da fila ativa e permite replay manual.

### Negativas

- A entrega pode levar horas em cenários com falhas consecutivas.
- Reprocessamento exige intervenção humana ou operação administrativa.
- A DLQ precisa de retenção e critérios operacionais que ainda não foram decididos.

## Rastreabilidade

- `[09:14] Larissa`, `[09:15] Diego` até `[09:18] Diego`
- `[09:42] Diego`, `[09:42] Sofia`
