import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '../lib/cn';
import { OverlayHeader } from './OverlayHeader';
import { modalScrimClasses, surfaceClasses } from './overlayClasses';

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  modal?: boolean;
  onBack?: () => void;
  className?: string;
};

export const Drawer = ({ open, onOpenChange, title, description, children, footer, modal = true, onBack, className }: DrawerProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} modal={modal}>
    <DialogPrimitive.Portal>
      {modal ? <DialogPrimitive.Overlay className={modalScrimClasses} /> : null}
      <DialogPrimitive.Content
        onOpenAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={modal ? undefined : (event) => event.preventDefault()}
        className={cn(
          surfaceClasses,
          'fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] w-full flex-col rounded-t-card pb-[env(safe-area-inset-bottom)] data-[state=open]:animate-sheet-in data-[state=closed]:animate-sheet-out sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none sm:pb-0 sm:data-[state=open]:animate-drawer-in sm:data-[state=closed]:animate-drawer-out',
          className,
        )}
      >
        <OverlayHeader title={title} description={description} onBack={onBack} />
        {children ? <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 md:px-5 md:pb-4">{children}</div> : null}
        {footer ? <div className="flex shrink-0 flex-wrap justify-end gap-2 px-3 py-3 md:px-5">{footer}</div> : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);
