import MarkdownInline from '@/components/assistant/markdown/MarkdownInline';
import MarkdownList from '@/components/assistant/markdown/MarkdownList';
import MarkdownTable from '@/components/assistant/markdown/MarkdownTable';
import { useMarkdown } from '@/hooks/assistant/useMarkdown';

type Props = { source: string };

export default function MarkdownContent({ source }: Props) {
  const blocks = useMarkdown(source);
  return (
    <div className="flex min-w-0 flex-col gap-3 text-body leading-relaxed text-foreground">
      {blocks.map((block, index) => {
        if (block.type === 'paragraph') return <p key={index} className="break-words"><MarkdownInline nodes={block.children} /></p>;
        if (block.type === 'heading') return <p key={index} className="text-body font-semibold text-foreground"><MarkdownInline nodes={block.children} /></p>;
        if (block.type === 'list') return <MarkdownList key={index} block={block} />;
        if (block.type === 'table') return <MarkdownTable key={index} block={block} />;
        if (block.type === 'code') return <pre key={index} className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-label">{block.value}</pre>;
        if (block.type === 'quote') return <blockquote key={index} className="rounded-lg bg-muted px-3 py-2 italic text-muted-foreground"><MarkdownInline nodes={block.children} /></blockquote>;
        return <hr key={index} className="border-border" />;
      })}
    </div>
  );
}
