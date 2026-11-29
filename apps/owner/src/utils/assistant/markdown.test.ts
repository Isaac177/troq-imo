import { describe, expect, test } from 'bun:test';
import { parseMarkdown } from './markdown';
import { parseInline, plainText } from './markdownInline';

describe('parseMarkdown', () => {
  test('reads a table with alignment', () => {
    const blocks = parseMarkdown('| Post | Price |\n| --- | ---: |\n| Studio | 800 000 |\n| Plot | 30 000 000 |');
    expect(blocks).toHaveLength(1);
    const table = blocks[0];
    if (table.type !== 'table') throw new Error('not a table');
    expect(table.align).toEqual(['left', 'right']);
    expect(table.rows).toHaveLength(2);
    expect(plainText(table.rows[1][1])).toBe('30 000 000');
  });

  test('reads paragraphs, lists and headings', () => {
    const blocks = parseMarkdown('## Title\n\nSome **bold** text\nsecond line\n\n- one\n- two\n\n1. first\n2. second');
    expect(blocks.map((block) => block.type)).toEqual(['heading', 'paragraph', 'list', 'list']);
    const ordered = blocks[3];
    if (ordered.type !== 'list') throw new Error('not a list');
    expect(ordered.ordered).toBe(true);
    expect(ordered.items).toHaveLength(2);
  });

  test('keeps code blocks verbatim', () => {
    const blocks = parseMarkdown('```\na | b\n---\n```');
    expect(blocks).toEqual([{ type: 'code', value: 'a | b\n---' }]);
  });

  test('pads short rows', () => {
    const blocks = parseMarkdown('| A | B |\n| - | - |\n| 1 |');
    const table = blocks[0];
    if (table.type !== 'table') throw new Error('not a table');
    expect(table.rows[0]).toHaveLength(2);
  });
});

describe('parseInline', () => {
  test('keeps only safe links', () => {
    expect(parseInline('[a](https://x.io) [b](javascript:alert(1))').filter((node) => node.type === 'link')).toHaveLength(1);
    expect(parseInline('[a](/posts/1)')[0].type).toBe('link');
  });

  test('reads bold, italic and code', () => {
    expect(parseInline('**a** *b* `c`').filter((node) => node.type !== 'text').map((node) => node.type)).toEqual(['strong', 'em', 'code']);
  });

  test('never produces markup from html', () => {
    expect(plainText(parseInline('<script>x</script>'))).toBe('<script>x</script>');
  });
});
