import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '../lib/cn';
import { OverlayHeader } from './OverlayHeader';
import { dialogSizes, modalScrimClasses, surfaceClasses, type DialogSize } from './overlayClasses';

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  className?: string;
};

export const Dialog = ({ open, onOpenChange, title, description, children, footer, size = 'md', className }: DialogProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={modalScrimClasses} />
      <DialogPrimitive.Content
        onOpenAutoFocus={(event) => event.preventDefault()}
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] w-full flex-col rounded-b-none rounded-t-card pb-[env(safe-area-inset-bottom)] data-[state=open]:animate-sheet-in data-[state=closed]:animate-sheet-out md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[calc(100%-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:pb-0 md:data-[state=open]:animate-dialog-in md:data-[state=closed]:animate-dialog-out',
          surfaceClasses,
          dialogSizes[size],
          className,
        )}
      >
        <OverlayHeader title={title} description={description} />
        {children ? <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 md:px-5 md:pb-4">{children}</div> : null}
        {footer ? <div className="flex shrink-0 flex-wrap justify-end gap-2 px-3 pb-3 md:px-5 md:pb-4">{footer}</div> : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);
