import { expect, test } from 'bun:test';
import { parseTextPage } from './textPage';

test('splits headings, paragraphs and lists', () => {
  const blocks = parseTextPage('Intro line\nsecond line\n\n## Title\n\n- one\n- two\n\nEnd');
  expect(blocks).toEqual([
    { type: 'paragraph', text: 'Intro line second line' },
    { type: 'heading', text: 'Title' },
    { type: 'list', items: ['one', 'two'] },
    { type: 'paragraph', text: 'End' },
  ]);
});

test('empty body gives no blocks', () => {
  expect(parseTextPage('  \n\n')).toEqual([]);
});
