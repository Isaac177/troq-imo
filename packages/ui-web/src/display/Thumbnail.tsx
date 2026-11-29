import { ImageOff } from 'lucide-react';
import { cn } from '../lib/cn';

type ThumbnailProps = {
  src?: string | null;
  alt: string;
  className?: string;
};

export const Thumbnail = ({ src, alt, className }: ThumbnailProps) =>
  src ? (
    <img src={src} alt={alt} loading="lazy" className={cn('h-10 w-14 shrink-0 rounded-lg object-cover', className)} />
  ) : (
    <span className={cn('flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground', className)} role="img" aria-label={alt}>
      <ImageOff className="size-4" aria-hidden="true" />
    </span>
  );
