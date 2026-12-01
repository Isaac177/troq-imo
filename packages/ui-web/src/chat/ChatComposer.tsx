import { ImagePlus, SendHorizontal, X } from 'lucide-react';
import { Button } from '../button/Button';
import { Textarea } from '../form/Textarea';
import type { PreparedImage } from '../avatar/resizeImage';
import { CHAT_BODY_LIMIT, useChatComposer } from './useChatComposer';

type Props = {
  onSend: (body: string, image?: PreparedImage) => Promise<boolean>;
  disabled?: boolean;
  sending?: boolean;
  placeholder: string;
  sendLabel: string;
  attachLabel?: string;
  removeLabel?: string;
  imageFailedLabel?: string;
};

export const ChatComposer = ({ onSend, disabled = false, sending = false, placeholder, sendLabel, attachLabel, removeLabel, imageFailedLabel }: Props) => {
  const composer = useChatComposer(onSend, disabled || sending);

  return (
    <form onSubmit={composer.onSubmit} className="flex flex-col gap-2">
      {composer.attachment ? (
        <div className="relative w-fit">
          <img src={composer.attachment} alt="" className="max-h-24 rounded-lg object-cover" />
          <Button type="button" variant="primary" size="icon" className="absolute -right-2 -top-2 size-6" icon={<X />} aria-label={removeLabel} title={removeLabel} onClick={composer.removeImage} />
        </div>
      ) : null}
      {composer.imageError && imageFailedLabel ? <p role="alert" className="text-label text-destructive">{imageFailedLabel}</p> : null}
      <div className="flex items-end gap-2">
        {attachLabel ? (
          <>
            <input ref={composer.input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" tabIndex={-1} onChange={(event) => void composer.pick(event)} />
            <Button type="button" variant="ghost" size="icon" disabled={disabled || sending} aria-label={attachLabel} title={attachLabel} icon={<ImagePlus />} onClick={composer.openPicker} />
          </>
        ) : null}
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
      </div>
    </form>
  );
};
