import { Camera, Trash2 } from 'lucide-react';
import { Avatar } from '../display/Avatar';
import { Button } from '../button/Button';
import type { PreparedImage } from './resizeImage';
import { ACCEPTED_IMAGES, useAvatarUpload } from './useAvatarUpload';

export type AvatarUploaderLabels = {
  change: string;
  remove: string;
  hint: string;
  unreadable: string;
  large: string;
  failed: string;
};

type Props = {
  name: string;
  src?: string | null;
  labels: AvatarUploaderLabels;
  onUpload: (image: PreparedImage) => Promise<void>;
  onRemove: () => Promise<void>;
};

export const AvatarUploader = ({ name, src, labels, onUpload, onRemove }: Props) => {
  const upload = useAvatarUpload(onUpload);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={name} src={src} className="size-20 text-title" />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon={<Camera />} loading={upload.busy} onClick={upload.choose}>
            {labels.change}
          </Button>
          {src ? (
            <Button variant="ghostDanger" size="sm" collapseLabel icon={<Trash2 />} aria-label={labels.remove} title={labels.remove} disabled={upload.busy} onClick={() => void onRemove()}>
              {labels.remove}
            </Button>
          ) : null}
        </div>
        <p className="text-label text-muted-foreground">{labels.hint}</p>
        {upload.error ? (
          <p role="alert" className="text-label text-destructive">
            {labels[upload.error]}
          </p>
        ) : null}
      </div>
      <input ref={upload.input} type="file" accept={ACCEPTED_IMAGES} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(event) => void upload.onChange(event)} />
    </div>
  );
};
