# Da Reunião ao Documento: Design Docs Gerados por IA

## Sobre o desafio

Este repositório contém a produção documental de uma feature de Webhooks de Notificação de Pedidos para o OMS existente. A entrega transforma a reunião registrada em `TRANSCRICAO.md` em PRD, RFC, FDD, ADRs e rastreabilidade, usando o código atual como fonte técnica.

O processo foi orientado pela regra de não inventar requisitos: decisões e itens foram mantidos quando havia timestamp na reunião ou caminho real no código.

## Ferramentas de IA utilizadas

- **Copilot SDK no VS Code:** leitura da transcrição e do código, elaboração dos documentos, revisão de consistência e geração do tracker.
- **GitHub:** referência futura para fork e entrega pública do repositório.

## Workflow adotado

1. Leitura integral da transcrição e identificação das decisões fechadas, descartes e pontos abertos.
2. Mapeamento dos padrões reais em `src`, `prisma` e `package.json`.
3. Escrita dos 6 ADRs como esqueleto das decisões arquiteturais.
4. Produção do RFC, mantendo alternativas e questões abertas sem repetir o FDD.
5. Produção do FDD com fluxos, contratos, erros, observabilidade e integração com o código.
6. Produção do PRD por consolidação de problema, escopo, requisitos e critérios.
7. Montagem do tracker e revisão cruzada contra documentos, timestamps e arquivos.
8. Substituição deste README e revisão final dos critérios.

## Prompts customizados

Prompt 1 — extração sem inventar:

```text
Leia TRANSCRICAO.md e liste separadamente: decisões fechadas, requisitos explícitos,
restrições, alternativas descartadas e questões em aberto. Para cada item, indique
timestamp e falante. Não proponha requisitos que não tenham origem na reunião.
Depois compare os itens com os arquivos reais do código.
```

Prompt 2 — revisão documental por fronteira:

```text
Revise PRD, RFC, FDD e ADRs. Remova conteúdo duplicado do RFC que pertença ao nível
de implementação do FDD. Garanta que o PRD não contenha detalhes internos e que cada
decisão fechada tenha um ADR correspondente. Liste itens sem rastreabilidade para
transcrição ou código e corrija ou remova esses itens.
```

## Iterações e ajustes

- Primeiro ajuste: separaram-se decisões arquiteturais em ADRs antes da produção dos documentos gerais, evitando que RFC e FDD misturassem alternativas descartadas com contratos.
- Segundo ajuste: o tracker foi criado como auditoria de origem, fazendo com que itens sem timestamp ou arquivo real fossem removidos ou reformulados.
- Terceiro ajuste: contratos públicos foram ampliados para incluir request, response e status code em pelo menos os seis endpoints HTTP relevantes.
- Quarta revisão: o README foi substituído pelo relato do processo e todos os arquivos existentes, não alterados pela feature, foram mantidos fora da entrega.

## Como navegar a entrega

Ordem sugerida:

1. `docs/PRD.md`: problema, público, escopo e métricas.
2. `docs/adrs/`: decisões arquiteturais fechadas.
3. `docs/RFC.md`: proposta técnica e alternativas.
4. `docs/FDD.md`: implementação, contratos e integração.
5. `docs/TRACKER.md`: origem de cada requisito e decisão.
6. `TRANSCRICAO.md`: fonte literal da reunião.

## Demonstração da Parte 2

### 1. Estado inicial

Antes da mudança conhecida da fase 2, a documentação estava ancorada no commit:

```text
eec48c8f6f87a5a2a9494f1d3de0e98a015b744f
```

O hash completo registrado antes da execução do changeset foi `eec48c8f6f87a5a2a9494f1d3de0e98a015b744f` e o metadado inicial apontava para o HTML e aos documentos da Parte 1.

### 2. A mudança

O patch foi aplicado com:

```bash
git apply fase-2/order-status-change.patch
```

Saída do diff aplicado:

```diff
-  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
+  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
```

O commit resultante foi:

```text
6a269ccdcf631c395b00ecf72a85b5cb0bfa6332
feat: allow shipped orders to be cancelled
```

### 3. A execução

Comando reproduzível utilizado:

```bash
npm run docs:update
```

Saída relevante:

```text
Anchor: 6934df1ce7ea42b64409516dbbd87a7b5d694615
git diff:
M src/modules/orders/order.status.ts
Documentos afetados pelo Tracker: docs/FDD.md, docs/adrs/ADR-007-maquina-de-estados-pedidos.md
source_commit atualizado para 6a269ccdcf631c395b00ecf72a85b5cb0bfa6332
```

O mecanismo executou `git diff <source_commit>..HEAD`, correlacionou `src/modules/orders/order.status.ts` com as linhas `Fonte = CODIGO` do Tracker e limitou a atualização ao FDD e ao ADR da máquina de estados.

### 4. Resultado

Trechos antes/depois registrados no FDD:

```diff
-Excluído: e-mail, dashboard visual, ordering global, rate limiting por cliente nesta fase e arquivamento automático da outbox.
+Excluído: e-mail, dashboard visual, ordering global, rate limiting por cliente nesta fase e arquivamento automático da outbox.
+
+Regra da máquina de estados vigente: um pedido em `SHIPPED` pode mudar para `DELIVERED` ou `CANCELLED`. Portanto, `SHIPPED` -> `CANCELLED` gera o mesmo evento `order.status_changed`, com `from_status: "SHIPPED"` e `to_status: "CANCELLED"`.

-Qualquer falha na outbox causa rollback da transação completa.
+Qualquer falha na outbox causa rollback da transação completa.
+
+A transição `SHIPPED` → `CANCELLED` também gera evento de mudança de status no outbox.
```

Trecho antes/depois registrado no ADR:

```diff
-Antes da mudança da fase 2, `SHIPPED` admitia somente `DELIVERED`.
+Antes da mudança da fase 2, `SHIPPED` admitia somente `DELIVERED`; após a mudança, também admite `CANCELLED`.
```

O novo `source_commit` gravado em `docs/site/docs-meta.json` é:

```text
6a269ccdcf631c395b00ecf72a85b5cb0bfa6332
```

Esse valor é igual ao commit que aplicou `SHIPPED -> CANCELLED`. O HTML em `docs/site/` foi regenerado e apresenta o mesmo hash em todas as páginas navegáveis.
