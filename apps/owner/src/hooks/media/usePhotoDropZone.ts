import { useCallback, useRef, useState } from 'react';

export const usePhotoDropZone = (disabled: boolean, onFiles: (files: File[]) => void) => {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const open = useCallback(() => {
    if (!disabled) input.current?.click();
  }, [disabled]);

  const take = useCallback((files: FileList | null) => {
    if (disabled || !files) return;
    onFiles(Array.from(files));
  }, [disabled, onFiles]);

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files);
  }, [take]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    if (!disabled) setOver(true);
  }, [disabled]);

  const onDragLeave = useCallback(() => setOver(false), []);

  const onPaste = useCallback((event: React.ClipboardEvent) => {
    const files = Array.from(event.clipboardData.files);
    if (files.length > 0) {
      event.preventDefault();
      onFiles(files);
    }
  }, [onFiles]);

  const onKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  }, [open]);

  return { input, over, open, take, onDrop, onDragOver, onDragLeave, onPaste, onKeyDown };
};
