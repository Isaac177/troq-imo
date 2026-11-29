import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import MarkdownInline from '@/components/assistant/markdown/MarkdownInline';
import type { MarkdownBlock } from '@/types/assistant/markdown';

type Props = { block: Extract<MarkdownBlock, { type: 'table' }> };

const alignClass = { left: 'text-left', right: 'text-right tabular-nums', center: 'text-center' } as const;

export default function MarkdownTable({ block }: Props) {
  return (
    <div className="animate-rise overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-max text-body">
        <thead className="bg-muted/60">
          <tr>
            {block.header.map((cell, column) => (
              <th key={column} scope="col" className={cn('px-3 py-2 text-label font-medium text-muted-foreground', alignClass[block.align[column] ?? 'left'])}>
                <MarkdownInline nodes={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {block.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="transition-colors duration-200 ease-in-out hover:bg-muted/40">
              {row.map((cell, column) => (
                <td key={column} className={cn('px-3 py-2 align-top', alignClass[block.align[column] ?? 'left'], column === 0 ? cn(textTones.identity, 'font-medium') : block.align[column] === 'right' ? textTones.count : 'text-foreground')}>
                  <MarkdownInline nodes={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
