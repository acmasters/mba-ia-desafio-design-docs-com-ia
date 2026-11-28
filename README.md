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
