import type { MarkdownAlign, MarkdownBlock, MarkdownInline } from '../../types/assistant/markdown';
import { parseInline } from './markdownInline';

const LIST_ITEM = /^\s*([-*+]|\d+[.)])\s+(.*)$/;

const splitRow = (line: string) => {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, '|').trim());
};

const isDivider = (line: string) => line.includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(line);

const alignOf = (cell: string): MarkdownAlign => {
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  if (left && right) return 'center';
  return right ? 'right' : 'left';
};

const startsBlock = (line: string, next: string) =>
  /^#{1,4}\s/.test(line) || LIST_ITEM.test(line) || line.startsWith('```') || /^>\s?/.test(line) || /^(-{3,}|\*{3,})$/.test(line.trim()) || (line.includes('|') && isDivider(next));

export const parseMarkdown = (source: string): MarkdownBlock[] => {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const at = (position: number) => lines[position] ?? '';
  const blocks: MarkdownBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = at(index);
    if (line.trim() === '') {
      index += 1;
      continue;
    }
    if (line.startsWith('```')) {
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !at(index).startsWith('```')) body.push(at(index++));
      index += 1;
      blocks.push({ type: 'code', value: body.join('\n') });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = Math.min(4, Math.max(2, (heading[1] ?? '##').length)) as 2 | 3 | 4;
      blocks.push({ type: 'heading', level, children: parseInline((heading[2] ?? '').trim()) });
      index += 1;
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push({ type: 'rule' });
      index += 1;
      continue;
    }
    if (line.includes('|') && isDivider(at(index + 1))) {
      const header = splitRow(line);
      const align = splitRow(at(index + 1)).map(alignOf);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && at(index).includes('|') && at(index).trim() !== '') rows.push(splitRow(at(index++)));
      blocks.push({
        type: 'table',
        align: header.map((_, column) => align[column] ?? 'left'),
        header: header.map(parseInline),
        rows: rows.map((row) => header.map((_, column) => parseInline(row[column] ?? ''))),
      });
      continue;
    }
    const first = LIST_ITEM.exec(line);
    if (first) {
      const ordered = /\d/.test(first[1] ?? '');
      const items: MarkdownInline[][] = [];
      while (index < lines.length) {
        const item = LIST_ITEM.exec(at(index));
        if (!item || /\d/.test(item[1] ?? '') !== ordered) break;
        items.push(parseInline((item[2] ?? '').trim()));
        index += 1;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(at(index))) quote.push(at(index++).replace(/^>\s?/, ''));
      blocks.push({ type: 'quote', children: parseInline(quote.join(' ')) });
      continue;
    }
    const paragraph: string[] = [line.trim()];
    index += 1;
    while (index < lines.length && at(index).trim() !== '' && !startsBlock(at(index), at(index + 1))) paragraph.push(at(index++).trim());
    blocks.push({ type: 'paragraph', children: parseInline(paragraph.join(' ')) });
  }
  return blocks;
};
