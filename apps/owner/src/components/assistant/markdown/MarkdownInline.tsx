import { Link } from 'react-router-dom';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { MarkdownInline as InlineNode } from '@/types/assistant/markdown';

type Props = { nodes: InlineNode[] };

export default function MarkdownInline({ nodes }: Props) {
  return (
    <>
      {nodes.map((node, index) => {
        if (node.type === 'text') return <span key={index}>{node.value}</span>;
        if (node.type === 'strong') return <strong key={index} className="font-semibold"><MarkdownInline nodes={node.children} /></strong>;
        if (node.type === 'em') return <em key={index}><MarkdownInline nodes={node.children} /></em>;
        if (node.type === 'code') return <code key={index} className="rounded bg-muted px-1 py-0.5 font-mono text-label">{node.value}</code>;
        const classes = cn(textTones.identity, 'underline-offset-2 transition-colors duration-200 ease-in-out hover:underline');
        return node.href.startsWith('/') ? (
          <Link key={index} to={node.href} className={classes}><MarkdownInline nodes={node.children} /></Link>
        ) : (
          <a key={index} href={node.href} target="_blank" rel="noopener noreferrer" className={classes}><MarkdownInline nodes={node.children} /></a>
        );
      })}
    </>
  );
}
