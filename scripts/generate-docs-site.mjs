import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const siteDir = path.join(root, 'docs/site');
const metaPath = path.join(siteDir, 'docs-meta.json');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function inlineMarkdown(value) {
  let text = escapeHtml(value);
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => {
    let target = href;
    if (target.startsWith('../')) target = target.slice(3);
    return `<a href="${escapeHtml(target)}">${escapeHtml(label)}</a>`;
  });
  return text;
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const output = [];
  let paragraph = [];
  let list = null;
  let code = null;
  let tableRows = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push(`<p>${paragraph.map(inlineMarkdown).join('<br>')}</p>`);
      paragraph = [];
    }
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.startsWith('```')) {
      flushParagraph();
      if (code === null) {
        code = [];
        continue;
      }
      output.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      code = null;
      continue;
    }
    if (code !== null) {
      code.push(line);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      if (list) {
        output.push(`</${list}>`);
        list = null;
      }
      continue;
    }
    if (line.startsWith('|') && line.endsWith('|')) {
      flushParagraph();
      tableRows.push(line);
      continue;
    }
    if (tableRows.length && !(line.startsWith('|') && line.endsWith('|'))) {
      const body = tableRows.filter((row) => !/^\|\s*-+\s*(\|\s*-+\s*)*\|$/.test(row));
      if (body.length) {
        const parsed = body.map((row) =>
          row.slice(1, -1).split('|').map((cell) => inlineMarkdown(cell.trim())),
        );
        const headers = parsed.shift() ?? [];
        output.push('<table><thead><tr>');
        headers.forEach((header) => output.push(`<th>${header}</th>`));
        output.push('</tr></thead><tbody>');
        parsed.forEach((row) => {
          output.push('<tr>');
          row.forEach((cell) => output.push(`<td>${cell}</td>`));
          output.push('</tr>');
        });
        output.push('</tbody></table>');
      }
      tableRows = [];
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      flushParagraph();
      const level = line.indexOf(' ');
      output.push(`<h${level}>${inlineMarkdown(heading[1])}</h${level}>`);
      continue;
    }
    const unordered = line.match(/^[-*]\s+(.+)$/);
    if (unordered) {
      flushParagraph();
      if (list !== 'ul') {
        if (list) output.push(`</${list}>`);
        output.push('<ul>');
        list = 'ul';
      }
      output.push(`<li>${inlineMarkdown(unordered[1])}</li>`);
      continue;
    }
    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (ordered) {
      flushParagraph();
      if (list !== 'ol') {
        if (list) output.push(`</${list}>`);
        output.push('<ol>');
        list = 'ol';
      }
      output.push(`<li>${inlineMarkdown(ordered[1])}</li>`);
      continue;
    }
    paragraph.push(line);
  }
  flushParagraph();
  if (list) output.push(`</${list}>`);
  if (tableRows.length) {
    const parsed = tableRows
      .filter((row) => !/^\|\s*-+\s*(\|\s*-+\s*)*\|$/.test(row))
      .map((row) => row.slice(1, -1).split('|').map((cell) => inlineMarkdown(cell.trim())));
    if (parsed.length) {
      const headers = parsed.shift();
      output.push('<table><thead><tr>');
      headers.forEach((header) => output.push(`<th>${header}</th>`));
      output.push('</tr></thead><tbody>');
      parsed.forEach((row) => {
        output.push('<tr>');
        row.forEach((cell) => output.push(`<td>${cell}</td>`));
        output.push('</tr>');
      });
      output.push('</tbody></table>');
    }
  }
  return output.join('\n');
}

async function writePage(filename, title, body, meta) {
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { max-width: 980px; margin: 0 auto; padding: 24px; font-family: system-ui, sans-serif; line-height: 1.55; color: #172033; }
    nav { display: flex; flex-wrap: wrap; gap: 12px; padding: 12px; background: #eef3f8; }
    nav a { color: #155eef; }
    .meta { border: 1px solid #cbd5e1; background: #f8fafc; padding: 12px; margin-bottom: 20px; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    th { background: #eef3f8; }
    pre { overflow-x: auto; background: #111827; color: #f9fafb; padding: 16px; }
    code { background: #edf2f7; padding: 2px 4px; }
    pre code { background: transparent; }
  </style>
</head>
<body>
  <nav>
    <a href="index.html">Início</a>
    <a href="prd.html">PRD</a>
    <a href="rfc.html">RFC</a>
    <a href="fdd.html">FDD</a>
    <a href="tracker.html">Tracker</a>
    <a href="adrs.html">ADRs</a>
  </nav>
  <p class="meta"><strong>Commit de origem:</strong> <code>${escapeHtml(meta.source_commit)}</code><br>
  <strong>Gerado em:</strong> ${escapeHtml(meta.generated_at)}</p>
  ${body}
</body>
</html>`;
  await writeFile(path.join(siteDir, filename), html);
}

await mkdir(siteDir, { recursive: true });

let meta;
if (existsSync(metaPath)) {
  meta = JSON.parse(await readFile(metaPath, 'utf8'));
} else {
  meta = {
    source_commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    generated_at: new Date().toISOString(),
    documents: ['docs/PRD.md', 'docs/RFC.md', 'docs/FDD.md', 'docs/adrs/', 'docs/TRACKER.md'],
  };
}

meta.generated_at = new Date().toISOString();
await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);

const documents = [
  ['PRD', 'prd.html', 'docs/PRD.md'],
  ['RFC', 'rfc.html', 'docs/RFC.md'],
  ['FDD', 'fdd.html', 'docs/FDD.md'],
  ['Tracker', 'tracker.html', 'docs/TRACKER.md'],
];

for (const [title, filename, relativePath] of documents) {
  const markdown = await readFile(path.join(root, relativePath), 'utf8');
  await writePage(filename, title, markdownToHtml(markdown), meta);
}

const adrDir = path.join(root, 'docs/adrs');
const adrFiles = (await readdir(adrDir)).filter((file) => /^ADR-\d{3}-.+\.md$/.test(file)).sort();
const adrContent = await Promise.all(
  adrFiles.map(async (file) => {
    const markdown = await readFile(path.join(adrDir, file), 'utf8');
    return `## ${file.replace(/\.md$/, '')}\n${markdown}`;
  }),
);
await writePage('adrs.html', 'ADRs', markdownToHtml(adrContent.join('\n\n')), meta);

const indexBody = `<h1>Documentação viva do OMS</h1>
<p>Pacote navegável gerado a partir dos documentos Markdown da Parte 1.</p>
<ul>
  <li><a href="prd.html">PRD</a></li>
  <li><a href="rfc.html">RFC</a></li>
  <li><a href="fdd.html">FDD</a></li>
  <li><a href="tracker.html">Tracker de rastreabilidade</a></li>
  <li><a href="adrs.html">ADRs</a></li>
</ul>`;
await writePage('index.html', 'Documentação viva do OMS', indexBody, meta);

console.log(`Site gerado em docs/site/ a partir do commit ${meta.source_commit}`);
