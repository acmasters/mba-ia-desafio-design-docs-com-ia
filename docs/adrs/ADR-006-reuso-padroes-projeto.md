# ADR-006: Reuso dos padrões existentes do projeto

- Status: Aceita
- Data: 2026-11-28

## Contexto

A aplicação adota módulos por domínio, validação Zod, classes de erro centralizadas, autenticação JWT e logging Pino. Introduzir padrões paralelos aumentaria a curva de manutenção e dividiria a forma como o time implementa e testa novos módulos.

## Decisão

Implementar o módulo de webhooks em `src/modules/webhooks/` com controller, service, repository, routes e schemas. Reutilizar `AppError`, `NotFoundError`, `ValidationError`, `authenticate`, `requireRole`, `validate`, o middleware centralizado de erros e o logger Pino.

Erros específicos terão prefixo `WEBHOOK_`. Integrações administrativas usarão `requireRole('ADMIN')`.

## Alternativas Consideradas

- **Padrões específicos e independentes para webhooks:** descartados para evitar duplicação de autenticação, validação, serialização de erros e logging.
- **Criar um novo framework genérico de módulos:** considerado fora da necessidade; o padrão existente já atende e não requer abstração adicional nesta fase.

## Consequências

### Positivas

- Preserva consistência arquitetural e reduz trabalho de integração.
- Permite que o middleware central processe `WEBHOOK_*` sem alterações especiais.
- Facilita testes seguindo os padrões já usados no projeto.

### Negativas

- Funcionalidades específicas de entrega exigirão classes e modelos novos dentro do padrão atual.
- Toda a configuração precisa ser conectada ao composição da aplicação em `src/app.ts` e `src/routes/index.ts`.

## Rastreabilidade

- `[09:27] Bruno` até `[09:30] Larissa`
- `[09:35] Larissa` até `[09:36] Sofia`
- `src/modules/orders/order.routes.ts`
- `src/middlewares/auth.middleware.ts`
- `src/middlewares/error.middleware.ts`
- `src/shared/errors/app-error.ts`
- `src/shared/logger/index.ts`
