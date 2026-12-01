import { SendHorizontal } from 'lucide-react';
import { Button } from '../button/Button';
import { Textarea } from '../form/Textarea';
import { CHAT_BODY_LIMIT, useChatComposer } from './useChatComposer';

type Props = {
  onSend: (body: string) => Promise<boolean>;
  disabled?: boolean;
  sending?: boolean;
  placeholder: string;
  sendLabel: string;
};

export const ChatComposer = ({ onSend, disabled = false, sending = false, placeholder, sendLabel }: Props) => {
  const composer = useChatComposer(onSend, disabled || sending);

  return (
    <form onSubmit={composer.onSubmit} className="flex items-end gap-2">
      <Textarea
        value={composer.text}
        onChange={(event) => composer.setText(event.target.value)}
        onKeyDown={composer.onKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        rows={1}
        maxLength={CHAT_BODY_LIMIT}
        disabled={disabled}
        className="max-h-32 min-h-9 flex-1 resize-none"
      />
      <Button type="submit" variant="primary" size="icon" loading={sending} disabled={!composer.canSend} aria-label={sendLabel} title={sendLabel} icon={<SendHorizontal />} />
    </form>
  );
};
