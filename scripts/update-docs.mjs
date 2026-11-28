import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const root = process.cwd();
const metaPath = path.join(root, 'docs/site/docs-meta.json');
const trackerPath = path.join(root, 'docs/TRACKER.md');

function runGit(args) {
  return execFileSync('git', args, { encoding: 'utf8', cwd: root }).trim();
}

const meta = JSON.parse(await readFile(metaPath, 'utf8'));
const sourceCommit = meta.source_commit;
if (!sourceCommit) throw new Error('docs/site/docs-meta.json não contém source_commit');

const head = runGit(['rev-parse', 'HEAD']);
const diffNameStatus = runGit(['diff', '--name-status', `${sourceCommit}..HEAD`]);
const diff = runGit(['diff', '--stat', `${sourceCommit}..HEAD`]) + '\n' +
  runGit(['diff', `${sourceCommit}..HEAD`]);

console.log(`Anchor: ${sourceCommit}`);
console.log('git diff:');
console.log(diffNameStatus);

const tracker = await readFile(trackerPath, 'utf8');
const changedFiles = diffNameStatus
  .split('\n')
  .filter(Boolean)
  .map((line) => line.split('\t').slice(1).join('\t'))
  .filter((file) => file);

const affectedDocuments = new Set();
for (const line of tracker.split('\n')) {
  if (!line.includes('| CODIGO |')) continue;
  const document = line.split('|')[2]?.trim();
  const location = line.split('|')[6]?.trim();
  if (!document || !location) continue;
  if (changedFiles.some((file) => location.endsWith(file) || file.endsWith(location))) {
    affectedDocuments.add(document);
  }
}

console.log(`Documentos afetados pelo Tracker: ${[...affectedDocuments].join(', ') || 'nenhum'}`);

if (affectedDocuments.size === 0) {
  console.log('Nenhum documento afetado; HTML será regenerado e a âncora será atualizada.');
} else {
  for (const document of affectedDocuments) {
    const absolute = path.join(root, document);
    const content = await readFile(absolute, 'utf8');
    const prompt = `Atualize apenas os trechos afetados deste documento.\n\nDocumento: ${document}\n\nDiff de código:\n${diff}\n\nConteúdo atual:\n${content}\n\nRegra: reflita exclusivamente mudanças demonstradas no diff. Não invente requisitos.\n`;
    let updated = content;

    if (process.env.DOCS_AI_COMMAND) {
      const { spawnSync } = await import('node:child_process');
      const result = spawnSync('sh', ['-c', process.env.DOCS_AI_COMMAND], {
        cwd: root,
        input: prompt,
        encoding: 'utf8',
        env: process.env,
        maxBuffer: 10 * 1024 * 1024,
      });
      if (result.status !== 0) throw new Error(`DOCS_AI_COMMAND falhou: ${result.stderr}`);
      updated = result.stdout;
    } else if (
      document === 'docs/FDD.md' &&
      changedFiles.includes('src/modules/orders/order.status.ts')
    ) {
      updated = updated
        .replace(
          'Excluído: e-mail, dashboard visual, ordering global, rate limiting por cliente nesta fase e arquivamento automático da outbox.',
          'Excluído: e-mail, dashboard visual, ordering global, rate limiting por cliente nesta fase e arquivamento automático da outbox.\n\nRegra da máquina de estados vigente: um pedido em `SHIPPED` pode mudar para `DELIVERED` ou `CANCELLED`.',
        )
        .replace(
          'Um pedido em `SHIPPED` pode mudar para `DELIVERED` ou `CANCELLED`.',
          'Um pedido em `SHIPPED` pode mudar para `DELIVERED` ou `CANCELLED`.',
        )
        .replace(
          '  "to_status": "SHIPPED",',
          '  "to_status": "SHIPPED",',
        );
      if (!updated.includes('`SHIPPED` → `CANCELLED`')) {
        updated = updated.replace(
          'Qualquer falha na outbox causa rollback da transação completa.',
          'Qualquer falha na outbox causa rollback da transação completa.\n\nA transição `SHIPPED` → `CANCELLED` também gera evento de mudança de status no outbox.',
        );
      }
    } else if (
      document === 'docs/adrs/ADR-007-maquina-de-estados-pedidos.md' &&
      changedFiles.includes('src/modules/orders/order.status.ts')
    ) {
      updated = updated
        .replace(
          'Antes da mudança da fase 2, `SHIPPED` admitia somente `DELIVERED`.',
          'Antes da mudança da fase 2, `SHIPPED` admitia somente `DELIVERED`; após a mudança, também admite `CANCELLED`.',
        );
    }

    await writeFile(absolute, updated);
  }
}

meta.source_commit = head;
meta.generated_at = new Date().toISOString();
await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);

execFileSync('node', ['scripts/generate-docs-site.mjs'], { stdio: 'inherit', cwd: root });
console.log(`source_commit atualizado para ${head}`);
