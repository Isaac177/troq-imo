import type { MarkdownInline } from '../../types/assistant/markdown';

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/;

const safeHref = (href: string) => (/^https?:\/\//i.test(href) || /^\/[^/]/.test(href) ? href : null);

export const parseInline = (text: string): MarkdownInline[] => {
  const out: MarkdownInline[] = [];
  let rest = text;
  while (rest.length > 0) {
    const match = TOKEN.exec(rest);
    if (!match) {
      out.push({ type: 'text', value: rest });
      break;
    }
    if (match.index > 0) out.push({ type: 'text', value: rest.slice(0, match.index) });
    const token = match[0];
    if (token.startsWith('**')) out.push({ type: 'strong', children: parseInline(token.slice(2, -2)) });
    else if (token.startsWith('`')) out.push({ type: 'code', value: token.slice(1, -1) });
    else if (token.startsWith('[')) {
      const split = token.indexOf('](');
      const label = token.slice(1, split);
      const href = safeHref(token.slice(split + 2, -1));
      if (href) out.push({ type: 'link', href, children: parseInline(label) });
      else out.push({ type: 'text', value: label });
    } else out.push({ type: 'em', children: parseInline(token.slice(1, -1)) });
    rest = rest.slice(match.index + token.length);
  }
  return out;
};

export const plainText = (nodes: MarkdownInline[]): string =>
  nodes.map((node) => ('value' in node ? node.value : plainText(node.children))).join('');
