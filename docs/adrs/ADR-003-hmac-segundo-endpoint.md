# ADR-003: HMAC-SHA256 com secret por endpoint

- Status: Aceita
- Data: 2026-11-28

## Contexto

Os clientes recebem payloads fora da infraestrutura da aplicação. Precisam validar autenticidade e integridade das mensagens. Uma única secret global criaria um risco transversal: o vazamento de uma secret exporia todos os endpoints.

## Decisão

Assinar o corpo JSON de cada entrega com HMAC-SHA256, usando uma secret exclusiva do endpoint webhook. A assinatura será enviada no header `X-Signature`.

Ao cadastrar um endpoint, a secret será gerada pela aplicação e devolvida na criação. A rota de manutenção permitirá rotação. Durante a troca, a secret anterior permanecerá válida por 24 horas e a nova secret passará a ser usada nas novas entregas.

URLs HTTP serão rejeitadas; somente HTTPS será aceito.

## Alternativas Consideradas

- **Chave secreta global da plataforma:** descartada porque vazamento em um cliente ou ambiente afetaria todas as integrações.
- **Assinatura sem compartilhamento de secret, como mTLS:** descartada desta fase por não ter sido proposta nem modelada na reunião como requisito operacional disponível.

## Consequências

### Positivas

- Permite validar origem e integridade sem confiar apenas no transporte.
- Limita o impacto de vazamento ao endpoint correspondente.
- A janela de 24 horas reduz indisponibilidade durante migração de secret.

### Negativas

- A operação precisa armazenar e proteger secrets por endpoint.
- Clientes devem implementar verificação de assinatura e troca segura.
- A rotação precisa de estados e auditoria para garantir que a secret antiga expire.

## Rastreabilidade

- `[09:19] Sofia` até `[09:23] Sofia`
- `src/middlewares/auth.middleware.ts`
- `src/middlewares/validate.middleware.ts`
