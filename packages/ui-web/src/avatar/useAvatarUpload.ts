import { useRef, useState, type ChangeEvent } from 'react';
import { prepareSquareImage, type PreparedImage } from './resizeImage';

export const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp,image/gif';
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

export const useAvatarUpload = (onUpload: (image: PreparedImage) => Promise<void>, size = 512) => {
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'unreadable' | 'large' | 'failed' | null>(null);

  const choose = () => input.current?.click();

  const onChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_SOURCE_BYTES) {
      setError('large');
      return;
    }
    setBusy(true);
    setError(null);
    let prepared: PreparedImage;
    try {
      prepared = await prepareSquareImage(file, size);
    } catch {
      setError('unreadable');
      setBusy(false);
      return;
    }
    try {
      await onUpload(prepared);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  };

  return { input, busy, error, choose, onChange };
};
