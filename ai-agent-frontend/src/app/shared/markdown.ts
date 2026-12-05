/** Minimal, HTML-escaping markdown renderer for agent replies (ported from the Thymeleaf page). */

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const inline = (s: string): string =>
  s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );

export function renderMarkdown(src: string): string {
  const codeBlocks: string[] = [];
  const text = src.replace(/\r\n/g, '\n').replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code: string) => {
    codeBlocks.push(code.replace(/\n$/, ''));
    return `\u0000${codeBlocks.length - 1}\u0000`;
  });
  const lines = escapeHtml(text).split('\n');
  let html = '';
  let list: 'ul' | 'ol' | null = null;
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      html += `<p>${inline(para.join('<br>'))}</p>`;
      para = [];
    }
  };
  const closeList = () => {
    if (list) {
      html += `</${list}>`;
      list = null;
    }
  };
  const openList = (type: 'ul' | 'ol') => {
    if (list !== type) {
      closeList();
      html += `<${type}>`;
      list = type;
    }
  };
  const cells = (row: string) =>
    row
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => inline(c.trim()));

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    let m: RegExpMatchArray | null;
    if (/^\u0000\d+\u0000$/.test(t)) {
      flushPara();
      closeList();
      html += `<pre><code>${escapeHtml(codeBlocks[+t.slice(1, -1)])}</code></pre>`;
    } else if (!t) {
      flushPara();
      closeList();
    } else if ((m = t.match(/^(#{1,6})\s+(.*)$/))) {
      flushPara();
      closeList();
      const tag = m[1].length <= 2 ? 'h3' : 'h4';
      html += `<${tag}>${inline(m[2])}</${tag}>`;
    } else if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) {
      flushPara();
      closeList();
      html += '<hr>';
    } else if (
      t.includes('|') &&
      i + 1 < lines.length &&
      /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(lines[i + 1].trim())
    ) {
      flushPara();
      closeList();
      const head = cells(t);
      i++;
      let rows = '';
      while (i + 1 < lines.length && lines[i + 1].includes('|') && lines[i + 1].trim()) {
        i++;
        rows += '<tr>' + cells(lines[i]).map((c) => `<td>${c}</td>`).join('') + '</tr>';
      }
      html += `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if ((m = t.match(/^[-*•+]\s+(.*)$/))) {
      flushPara();
      openList('ul');
      html += `<li>${inline(m[1])}</li>`;
    } else if ((m = t.match(/^\d+[.)]\s+(.*)$/))) {
      flushPara();
      openList('ol');
      html += `<li>${inline(m[1])}</li>`;
    } else if (list && /^\s{2,}/.test(line)) {
      html = html.replace(/<\/li>$/, `<br>${inline(t)}</li>`);
    } else {
      closeList();
      para.push(t);
    }
  }
  flushPara();
  closeList();
  return html;
}
