import type { TextBlock } from '@mungini/utils';

export default function TextPageBody({ blocks }: { blocks: TextBlock[] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, index) => {
        if (block.type === 'heading') return <h2 key={index} className="mt-4 text-title font-semibold">{block.text}</h2>;
        if (block.type === 'list') {
          return (
            <ul key={index} className="flex list-disc flex-col gap-1.5 pl-5 text-body text-foreground">
              {block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
            </ul>
          );
        }
        return <p key={index} className="text-body leading-relaxed text-foreground">{block.text}</p>;
      })}
    </div>
  );
}
