import { Check, Copy } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import MarkdownContent from '@/components/assistant/markdown/MarkdownContent';
import { useCopy } from '@/hooks/assistant/useCopy';

type Props = { text: string; copyLabel: string; copiedLabel: string };

export default function ReplyCard({ text, copyLabel, copiedLabel }: Props) {
  const { copied, copy } = useCopy(text);
  return (
    <div className="flex animate-rise flex-col gap-1.5">
      <MarkdownContent source={text} />
      <div className="flex">
        <Button variant="ghost" size="icon" icon={copied ? <Check className="text-success" /> : <Copy />} aria-label={copied ? copiedLabel : copyLabel} title={copied ? copiedLabel : copyLabel} onClick={copy} />
      </div>
    </div>
  );
}
