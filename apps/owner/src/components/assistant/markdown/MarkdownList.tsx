import MarkdownInline from '@/components/assistant/markdown/MarkdownInline';
import type { MarkdownBlock } from '@/types/assistant/markdown';

type Props = { block: Extract<MarkdownBlock, { type: 'list' }> };

export default function MarkdownList({ block }: Props) {
  const items = block.items.map((item, index) => <li key={index} className="pl-1"><MarkdownInline nodes={item} /></li>);
  return block.ordered ? <ol className="list-decimal space-y-1 pl-5 text-body">{items}</ol> : <ul className="list-disc space-y-1 pl-5 text-body">{items}</ul>;
}
