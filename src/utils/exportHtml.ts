import type { ConvertedDocument } from '../types/notes';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateStandaloneHtml(doc: ConvertedDocument, title: string): string {
  const tocMarkup =
    doc.toc.length > 0
      ? `<aside class="toc">
          <p class="toc-label">Contents</p>
          <ul>
            ${doc.toc
              .map(
                (item) =>
                  `<li class="lvl-${item.level}"><a href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`
              )
              .join('\n')}
          </ul>
        </aside>`
      : '';

  const bodyMarkup = doc.blocks
    .map((block) => {
      switch (block.type) {
        case 'h1':
          return `<h1 id="${escapeHtml(block.id)}">${escapeHtml(block.text || '')}</h1>`;
        case 'h2':
          return `<h2 id="${escapeHtml(block.id)}">${escapeHtml(block.text || '')}</h2>`;
        case 'h3':
          return `<h3 id="${escapeHtml(block.id)}">${escapeHtml(block.text || '')}</h3>`;
        case 'paragraph':
          return `<p>${escapeHtml(block.text || '')}</p>`;
        case 'bullet-list':
          return `<ul>${(block.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
        case 'numbered-list':
          return `<ol>${(block.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ol>`;
        case 'callout':
          return `<div class="callout"><strong>${escapeHtml(block.label || 'Note')}</strong><p>${escapeHtml(block.text || '')}</p></div>`;
        case 'page-break':
          return `<div class="page-break"><span>Page ${block.page}</span></div>`;
        default:
          return '';
      }
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — stdty</title>
  <style>
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; background: #ffffff; color: #111827; }
    body {
      margin: 0;
      background: #ffffff;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      line-height: 1.72;
    }
    .wrap {
      max-width: 1100px;
      margin: 0 auto;
      padding: 48px 24px 96px;
      display: grid;
      grid-template-columns: ${doc.toc.length > 0 ? '240px minmax(0, 1fr)' : 'minmax(0, 1fr)'};
      gap: 48px;
      align-items: start;
    }
    .toc {
      position: sticky;
      top: 32px;
      border-left: 1px solid #e5e7eb;
      padding-left: 14px;
    }
    .toc-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9ca3af;
      margin: 0 0 10px;
      font-weight: 600;
    }
    .toc ul { list-style: none; padding: 0; margin: 0; }
    .toc li { margin-bottom: 6px; }
    .toc li.lvl-2 { padding-left: 10px; }
    .toc li.lvl-3 { padding-left: 20px; }
    .toc a { color: #4b5563; text-decoration: none; font-size: 13px; }
    .toc a:hover { color: #111827; }
    article { max-width: 720px; width: 100%; margin: 0 auto; }
    .doc-title { font-size: 2.25rem; line-height: 1.18; letter-spacing: -0.03em; margin: 0 0 8px; }
    .doc-meta { font-size: 0.85rem; color: #6b7280; padding-bottom: 20px; margin-bottom: 32px; border-bottom: 1px solid #e5e7eb; }
    h1 { font-size: 1.65rem; margin: 2rem 0 0.6rem; letter-spacing: -0.02em; }
    h2 { font-size: 1.3rem; margin: 1.6rem 0 0.5rem; letter-spacing: -0.015em; }
    h3 { font-size: 1.1rem; margin: 1.3rem 0 0.4rem; }
    p { margin: 0 0 1.05rem; color: #1f2937; }
    ul, ol { margin: 0.4rem 0 1.2rem; padding-left: 1.45rem; color: #1f2937; }
    li { margin-bottom: 0.35rem; }
    .callout {
      margin: 1.3rem 0;
      padding: 14px 18px;
      border-radius: 10px;
      background: #f8fafc;
      border-left: 3px solid #111827;
    }
    .callout strong {
      display: block;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 4px;
    }
    .callout p { margin: 0; }
    .page-break {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 2rem 0 1.3rem;
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9ca3af;
    }
    .page-break::before, .page-break::after {
      content: "";
      flex: 1;
      height: 1px;
      background: #e5e7eb;
    }
    @media (max-width: 860px) {
      .wrap { grid-template-columns: 1fr; }
      .toc { position: static; margin-bottom: 16px; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    ${tocMarkup}
    <article>
      <h1 class="doc-title">${escapeHtml(title)}</h1>
      <div class="doc-meta">${doc.pageCount} pages &middot; ${doc.wordCount} words &middot; ${doc.readingTimeMinutes} min read &middot; Converted with stdty</div>
      ${bodyMarkup}
    </article>
  </div>
</body>
</html>`;
}

export function generateMarkdown(doc: ConvertedDocument, title: string): string {
  const lines: string[] = [`# ${title}`, ''];
  for (const block of doc.blocks) {
    switch (block.type) {
      case 'h1':
        lines.push(`# ${block.text}`, '');
        break;
      case 'h2':
        lines.push(`## ${block.text}`, '');
        break;
      case 'h3':
        lines.push(`### ${block.text}`, '');
        break;
      case 'paragraph':
        lines.push(block.text || '', '');
        break;
      case 'bullet-list':
        for (const item of block.items || []) lines.push(`- ${item}`);
        lines.push('');
        break;
      case 'numbered-list':
        (block.items || []).forEach((item, idx) => lines.push(`${idx + 1}. ${item}`));
        lines.push('');
        break;
      case 'callout':
        lines.push(`> **${block.label || 'Note'}:** ${block.text}`, '');
        break;
      case 'page-break':
        lines.push(`---`, '');
        break;
    }
  }
  return lines.join('\n');
}
