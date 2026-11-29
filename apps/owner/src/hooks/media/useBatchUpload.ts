import { useState } from 'react';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png'];

export type UploadPayload = { fileName: string; mimeType: string; contentBase64: string; altEn: string; altFr: string };
export type UploadItem = { key: string; file: File; status: 'pending' | 'uploading' | 'done' | 'error'; error: string | null; altEn: string; altFr: string };

type Options = {
  upload: (payload: UploadPayload) => Promise<string | null>;
  invalidSize: string;
  invalidType: string;
  unreadable: string;
  onUploaded: () => Promise<void> | void;
  maxFiles: number;
};

const readBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => {
    const value = typeof reader.result === 'string' ? reader.result : '';
    resolve(value.includes(',') ? value.slice(value.indexOf(',') + 1) : value);
  };
  reader.onerror = () => reject(new Error('read'));
  reader.readAsDataURL(file);
});

export const useBatchUpload = ({ upload, invalidSize, invalidType, unreadable, onUploaded, maxFiles }: Options) => {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [running, setRunning] = useState(false);

  const patch = (key: string, change: Partial<UploadItem>) => setItems((current) => current.map((item) => (item.key === key ? { ...item, ...change } : item)));

  const add = (files: File[]) => {
    setItems((current) => {
      const room = Math.max(0, maxFiles - current.length);
      const next = files.slice(0, room).map((file): UploadItem => {
        const problem = file.size > MAX_BYTES ? invalidSize : !TYPES.includes(file.type) ? invalidType : null;
        return { key: crypto.randomUUID(), file, status: problem ? 'error' : 'pending', error: problem, altEn: '', altFr: '' };
      });
      return [...current, ...next];
    });
  };

  const sendOne = async (item: UploadItem) => {
    patch(item.key, { status: 'uploading', error: null });
    try {
      const contentBase64 = await readBase64(item.file);
      const error = await upload({ fileName: item.file.name, mimeType: item.file.type, contentBase64, altEn: item.altEn, altFr: item.altFr });
      patch(item.key, error ? { status: 'error', error } : { status: 'done', error: null });
      return !error;
    } catch {
      patch(item.key, { status: 'error', error: unreadable });
      return false;
    }
  };

  const start = async () => {
    setRunning(true);
    let uploaded = false;
    for (const item of items.filter((candidate) => candidate.status === 'pending' || (candidate.status === 'error' && candidate.file.size <= MAX_BYTES && TYPES.includes(candidate.file.type)))) {
      if (await sendOne(item)) uploaded = true;
    }
    setRunning(false);
    if (uploaded) await onUploaded();
  };

  return {
    items, running, add, start,
    remove: (key: string) => setItems((current) => current.filter((item) => item.key !== key)),
    setAlt: (key: string, field: 'altEn' | 'altFr', value: string) => patch(key, field === 'altEn' ? { altEn: value } : { altFr: value }),
    reset: () => setItems([]),
    total: items.length,
    done: items.filter((item) => item.status === 'done').length,
    startable: items.some((item) => item.status === 'pending' || (item.status === 'error' && item.file.size <= MAX_BYTES && TYPES.includes(item.file.type))),
    maxFiles,
  };
};

export type BatchUploadView = ReturnType<typeof useBatchUpload>;
