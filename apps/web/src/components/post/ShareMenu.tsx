'use client';

import { Copy, Mail, Share2 } from 'lucide-react';
import { Button, Popover } from '@mungini/ui-web';
import SocialGlyph from '@/components/layout/SocialGlyph';
import { usePostShare } from '@/hooks/posts/usePostShare';
import { socials } from '@/utils/social/socials';

type Props = { offerId: string; city: string; path: string; title: string };

const shapesOf = (key: string) => socials.find((item) => item.key === key)?.shapes ?? [];

const itemClass = 'flex h-9 w-full items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted';

export default function ShareMenu({ offerId, city, path, title }: Props) {
  const view = usePostShare(offerId, city, path, title);

  return (
    <Popover
      open={view.open}
      onOpenChange={view.onOpenChange}
      align="end"
      className="w-[220px]"
      trigger={
        <Button variant="outline" className="flex-1" icon={<Share2 />}>
          {view.labels.share}
        </Button>
      }
    >
      <div className="flex flex-col gap-0.5">
        <button type="button" onClick={() => void view.copy()} className={itemClass}>
          <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
          {view.labels.copy}
        </button>
        <a href={view.targets().whatsapp} target="_blank" rel="noopener noreferrer" onClick={view.track} className={itemClass}>
          <SocialGlyph shapes={shapesOf('whatsapp')} />
          {view.labels.whatsapp}
        </a>
        <a href={view.targets().facebook} target="_blank" rel="noopener noreferrer" onClick={view.track} className={itemClass}>
          <SocialGlyph shapes={shapesOf('facebook')} />
          {view.labels.facebook}
        </a>
        <a href={view.targets().x} target="_blank" rel="noopener noreferrer" onClick={view.track} className={itemClass}>
          <SocialGlyph shapes={shapesOf('x')} />
          {view.labels.x}
        </a>
        <a href={view.targets().email} onClick={view.track} className={itemClass}>
          <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
          {view.labels.email}
        </a>
      </div>
    </Popover>
  );
}
