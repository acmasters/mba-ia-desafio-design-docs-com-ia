# Tracker de Rastreabilidade

| ID | Documento | Tipo | Conteúdo (resumo) | Fonte | Localização |
|---|---|---|---|---|---|
| PRD-FR-01 | docs/PRD.md | Requisito Funcional | Clientes B2B precisam receber notificações de status | TRANSCRICAO | [09:00] Marcos |
| PRD-FR-02 | docs/PRD.md | Requisito Funcional | Entrega considerada em tempo real abaixo de 10 segundos | TRANSCRICAO | [09:02] Marcos |
| PRD-FR-03 | docs/PRD.md | Requisito Funcional | Webhooks são exclusivamente outbound | TRANSCRICAO | [09:02] Sofia |
| PRD-FR-04 | docs/PRD.md | Requisito Funcional | Síncrono dentro de changeStatus está fora | TRANSCRICAO | [09:04] Larissa |
| PRD-FR-05 | docs/PRD.md | Requisito Funcional | Criar endpoint por customer com URL e status inscritos | TRANSCRICAO | [09:31] Marcos |
| PRD-FR-06 | docs/PRD.md | Requisito Funcional | CRUD de configuração de webhook | TRANSCRICAO | [09:33] Bruno |
| PRD-FR-07 | docs/PRD.md | Requisito Funcional | Consultar histórico das últimas entregas | TRANSCRICAO | [09:34] Marcos |
| PRD-FR-08 | docs/PRD.md | Requisito Funcional | Replay manual da DLQ por ADMIN | TRANSCRICAO | [09:35] Larissa |
| PRD-FR-09 | docs/PRD.md | Requisito Funcional | Secret única por endpoint | TRANSCRICAO | [09:21] Sofia |
| PRD-FR-10 | docs/PRD.md | Requisito Funcional | Rotação com grace period de 24 horas | TRANSCRICAO | [09:21] Sofia |
| PRD-FR-11 | docs/PRD.md | Requisito Funcional | Rejeitar URLs HTTP | TRANSCRICAO | [09:23] Sofia |
| PRD-FR-12 | docs/PRD.md | Requisito Funcional | Limite de payload de 64 KB | TRANSCRICAO | [09:24] Larissa |
| PRD-FR-13 | docs/PRD.md | Requisito Funcional | Deduplicação pelo cliente com X-Event-Id | TRANSCRICAO | [09:25] Diego |
| PRD-FR-14 | docs/PRD.md | Requisito Funcional | Módulo segue estrutura controller/service/repository/routes/schemas | TRANSCRICAO | [09:27] Bruno |
| PRD-FR-15 | docs/PRD.md | Requisito Funcional | CRUD pode usar role autenticada nesta fase | TRANSCRICAO | [09:36] Sofia |
| PRD-RNF-01 | docs/PRD.md | Requisito Não Funcional | Retry com cinco tentativas | TRANSCRICAO | [09:15] Diego |
| PRD-RNF-02 | docs/PRD.md | Requisito Não Funcional | Backoff de 1m/5m/30m/2h/12h | TRANSCRICAO | [09:17] Diego |
| PRD-RNF-03 | docs/PRD.md | Requisito Não Funcional | Timeout HTTP de 10 segundos | TRANSCRICAO | [09:42] Sofia |
| PRD-RNF-04 | docs/PRD.md | Requisito Não Funcional | Polling de 2 segundos | TRANSCRICAO | [09:09] Diego |
| PRD-RNF-05 | docs/PRD.md | Requisito Não Funcional | At-least-once com duplicatas possíveis | TRANSCRICAO | [09:24] Diego |
| PRD-OUT-01 | docs/PRD.md | Restrição | E-mail está fora de escopo | TRANSCRICAO | [09:37] Larissa |
| PRD-OUT-02 | docs/PRD.md | Restrição | Dashboard visual está fora de escopo | TRANSCRICAO | [09:39] Larissa |
| PRD-OUT-03 | docs/PRD.md | Restrição | Rate limiting fica aberto para observação | TRANSCRICAO | [09:39] Diego |
| PRD-RISK-01 | docs/PRD.md | Risco | Cliente pode permanecer indisponível | TRANSCRICAO | [09:14] Larissa |
| PRD-RISK-02 | docs/PRD.md | Risco | Vazamento de secret afeta integrações | TRANSCRICAO | [09:22] Diego |
| RFC-PROP-01 | docs/RFC.md | Decisão | Outbox em MySQL na mesma transação | TRANSCRICAO | [09:06] Diego |
| RFC-PROP-02 | docs/RFC.md | Decisão | Worker separado em polling | TRANSCRICAO | [09:11] Diego |
| RFC-PROP-03 | docs/RFC.md | Decisão | HMAC-SHA256 por endpoint | TRANSCRICAO | [09:20] Sofia |
| RFC-PROP-04 | docs/RFC.md | Decisão | Worker usa Prisma em processo próprio | TRANSCRICAO | [09:30] Bruno |
| RFC-ALT-01 | docs/RFC.md | Alternativa descartada | Redis Streams exigiria nova infraestrutura | TRANSCRICAO | [09:07] Diego |
| RFC-ALT-02 | docs/RFC.md | Trade-off | HTTP síncrono foi descartado por acoplamento | TRANSCRICAO | [09:04] Bruno |
| RFC-ALT-03 | docs/RFC.md | Alternativa descartada | Trigger do banco não notifica processo externo | TRANSCRICAO | [09:09] Diego |
| RFC-OPEN-01 | docs/RFC.md | Questão em aberto | Rate limiting ainda não decidida | TRANSCRICAO | [09:39] Larissa |
| RFC-OPEN-02 | docs/RFC.md | Restrição | Não há ordering global; apenas por order_id | TRANSCRICAO | [09:13] Larissa |
| RFC-OPEN-03 | docs/RFC.md | Questão em aberto | Retenção e operação detalhada da DLQ não definida | TRANSCRICAO | [09:18] Diego |
| FDD-FLOW-01 | docs/FDD.md | Fluxo | Evento criado dentro da transação de changeStatus | TRANSCRICAO | [09:40] Bruno |
| FDD-FLOW-02 | docs/FDD.md | Fluxo | Falha da outbox reverte status e histórico | TRANSCRICAO | [09:41] Diego |
| FDD-FLOW-03 | docs/FDD.md | Fluxo | Worker busca pendentes a cada 2 segundos | TRANSCRICAO | [09:09] Diego |
| FDD-FLOW-04 | docs/FDD.md | Fluxo | Resposta não 2xx gera retry | TRANSCRICAO | [09:15] Diego |
| FDD-FLOW-05 | docs/FDD.md | Fluxo | DLQ separada com payload, motivo e timestamp | TRANSCRICAO | [09:18] Diego |
| FDD-FLOW-06 | docs/FDD.md | Fluxo | Replay cria novo estado pendente na outbox | TRANSCRICAO | [09:18] Diego |
| FDD-CONTRATO-01 | docs/FDD.md | Contrato | Payload contém event_id e event_type | TRANSCRICAO | [09:43] Diego |
| FDD-CONTRATO-02 | docs/FDD.md | Contrato | Payload contém order_id, status anterior e novo | TRANSCRICAO | [09:43] Diego |
| FDD-CONTRATO-03 | docs/FDD.md | Contrato | Não enviar items no payload | TRANSCRICAO | [09:44] Bruno |
| FDD-CONTRATO-04 | docs/FDD.md | Contrato | Headers X-Event-Id e X-Signature | TRANSCRICAO | [09:44] Diego |
| FDD-CONTRATO-05 | docs/FDD.md | Contrato | Header adicional X-Webhook-Id | TRANSCRICAO | [09:45] Sofia |
| FDD-CONTRATO-06 | docs/FDD.md | Contrato | X-Timestamp no request | TRANSCRICAO | [09:44] Diego |
| FDD-ERROR-01 | docs/FDD.md | Matriz de Erros | Prefixo WEBHOOK_ para erros do módulo | TRANSCRICAO | [09:28] Bruno |
| FDD-OBS-01 | docs/FDD.md | Observabilidade | Logs Pino existentes devem ser reutilizados | TRANSCRICAO | [09:29] Bruno |
| ADR-001 | docs/adrs/ADR-001-outbox-no-mysql.md | Decisão | Outbox no MySQL | TRANSCRICAO | [09:06] Diego |
| ADR-002 | docs/adrs/ADR-002-retry-backoff-dlq.md | Decisão | Retry e DLQ | TRANSCRICAO | [09:17] Larissa |
| ADR-003 | docs/adrs/ADR-003-hmac-segundo-endpoint.md | Decisão | HMAC-SHA256 e secret por endpoint | TRANSCRICAO | [09:20] Sofia |
| ADR-004 | docs/adrs/ADR-004-at-least-once-event-id.md | Decisão | At-least-once com X-Event-Id | TRANSCRICAO | [09:24] Diego |
| ADR-005 | docs/adrs/ADR-005-worker-polling-separado.md | Decisão | Worker separado em polling | TRANSCRICAO | [09:11] Diego |
| ADR-006 | docs/adrs/ADR-006-reuso-padroes-projeto.md | Decisão | Reuso dos padrões existentes | TRANSCRICAO | [09:30] Larissa |
| COD-01 | docs/FDD.md | Integração | changeStatus executa transação Prisma com pedido, estoque e histórico | CODIGO | src/modules/orders/order.service.ts |
| COD-02 | docs/FDD.md | Integração | Máquina de estados permite transições por status | CODIGO | src/modules/orders/order.status.ts |
| COD-03 | docs/FDD.md | Integração | Modelos atuais de pedido, customer e histórico existem no Prisma | CODIGO | prisma/schema.prisma |
| COD-04 | docs/FDD.md | Integração | buildControllers compõe módulos pelo padrão atual | CODIGO | src/app.ts |
| COD-05 | docs/FDD.md | Integração | Routers são montados em /api/v1 | CODIGO | src/routes/index.ts |
| COD-06 | docs/FDD.md | Integração | authenticate e requireRole já existem | CODIGO | src/middlewares/auth.middleware.ts |
| COD-07 | docs/FDD.md | Integração | Middleware central serializa AppError e Zod | CODIGO | src/middlewares/error.middleware.ts |
| COD-08 | docs/FDD.md | Integração | AppError possui statusCode e errorCode | CODIGO | src/shared/errors/app-error.ts |
| COD-09 | docs/FDD.md | Integração | Pino já possui redaction de authorization e tokens | CODIGO | src/shared/logger/index.ts |
| COD-10 | docs/FDD.md | Integração | createPrismaClient usa DATABASE_URL | CODIGO | src/config/database.ts |
| COD-11 | docs/FDD.md | Integração | Server possui bootstrap e shutdown separados | CODIGO | src/server.ts |
| COD-12 | docs/PRD.md | Dependência | Projeto usa Node >=20 | CODIGO | package.json |
| COD-13 | docs/PRD.md | Dependência | Prisma, Zod, Pino, JWT e UUID já são dependências | CODIGO | package.json |
| COD-14 | docs/FDD.md | Contrato | API usa validação Zod de params, query e body | CODIGO | src/middlewares/validate.middleware.ts |
| COD-15 | docs/FDD.md | Integração | Orders usa router autenticado e valida status por Zod | CODIGO | src/modules/orders/order.routes.ts |
| COD-16 | docs/adrs/ADR-006-reuso-padroes-projeto.md | Decisão | Códigos de erro existentes são centralizados | CODIGO | src/shared/errors/http-errors.ts |
| COD-17 | docs/adrs/ADR-007-maquina-de-estados-pedidos.md | Decisão | Máquina de estados permite SHIPPED -> CANCELLED | CODIGO | src/modules/orders/order.status.ts |
