import { useCallback, useEffect, useRef, useState } from 'react';
import { readBase64 } from '@/utils/media/readBase64';
import { toSupportedImage } from '@/utils/media/supportedImage';
import {
  UPLOAD_CONCURRENCY,
  firstCover,
  nextWaiting,
  patchItem,
  slotsLeft,
  validateFile,
  type FileCheck,
  type PhotoItem,
} from '@/utils/media/photoQueue';
import type { PhotoUploadPayload, PhotoUploadResult } from '@/types/media/media';

type Options = {
  maxFiles: number;
  initialCount: number;
  autoStart: boolean;
  messages: FileCheck & { unreadable: string };
  upload: (payload: PhotoUploadPayload) => Promise<PhotoUploadResult>;
  onUploaded: (result: PhotoUploadResult) => Promise<void> | void;
};

const localKey = () => `local-${crypto.randomUUID()}`;

export const useLocalPhotoQueue = ({ maxFiles, initialCount, autoStart, messages, upload, onUploaded }: Options) => {
  const [items, setItems] = useState<PhotoItem[]>([]);
  const [busy, setBusy] = useState(false);
  const itemsRef = useRef<PhotoItem[]>([]);
  const previews = useRef<Record<string, string>>({});
  const files = useRef<Record<string, File>>({});
  const running = useRef(false);
  const target = useRef<string | null>(null);

  const commit = useCallback((change: (current: PhotoItem[]) => PhotoItem[]) => {
    setItems((current) => {
      const next = firstCover(change(current));
      itemsRef.current = next;
      return next;
    });
  }, []);

  const sendOne = useCallback(async (item: PhotoItem) => {
    commit((current) => patchItem(current, item.key, { status: 'uploading', error: null }));
    const file = files.current[item.key];
    if (!file) {
      commit((current) => patchItem(current, item.key, { status: 'failed', error: messages.unreadable }));
      return;
    }
    try {
      const prepared = await toSupportedImage(file);
      if (!prepared) {
        commit((current) => patchItem(current, item.key, { status: 'failed', error: messages.unreadable }));
        return;
      }
      const contentBase64 = await readBase64(prepared.blob);
      const result = await upload({ fileName: item.fileName, mimeType: prepared.mimeType, contentBase64, altEn: item.altEn, altFr: item.altFr });
      if (result.error) {
        commit((current) => patchItem(current, item.key, { status: 'failed', error: result.error ?? messages.unreadable }));
        return;
      }
      commit((current) => patchItem(current, item.key, {
        status: 'done',
        error: null,
        id: result.id ?? null,
        url: result.url ?? previews.current[item.key] ?? null,
      }));
      await onUploaded(result);
    } catch {
      commit((current) => patchItem(current, item.key, { status: 'failed', error: messages.unreadable }));
    }
  }, [commit, messages.unreadable, onUploaded, upload]);

  const run = useCallback(async (targetId: string) => {
    if (targetId) target.current = targetId;
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    try {
      for (;;) {
        const batch = nextWaiting(itemsRef.current, UPLOAD_CONCURRENCY);
        if (batch.length === 0) break;
        await Promise.all(batch.map(sendOne));
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
    return itemsRef.current.every((item) => item.status === 'done');
  }, [sendOne]);

  const setTarget = useCallback((targetId: string) => {
    target.current = targetId;
  }, []);

  const add = useCallback((input: File[]) => {
    const room = slotsLeft(itemsRef.current.length + initialCount, maxFiles);
    const accepted = input.slice(0, room);
    const overflow = input.slice(room);
    const next = [...itemsRef.current];
    for (const file of accepted) {
      const key = localKey();
      const url = URL.createObjectURL(file);
      previews.current[key] = url;
      files.current[key] = file;
      const problem = validateFile(file, messages);
      next.push({
        key,
        id: null,
        source: 'local',
        url,
        fileName: file.name,
        sizeBytes: file.size,
        altEn: '',
        altFr: '',
        isCover: false,
        status: problem ? 'invalid' : 'waiting',
        error: problem,
      });
    }
    for (const file of overflow) {
      next.push({
        key: localKey(),
        id: null,
        source: 'local',
        url: null,
        fileName: file.name,
        sizeBytes: file.size,
        altEn: '',
        altFr: '',
        isCover: false,
        status: 'invalid',
        error: messages.invalidSize,
      });
    }
    commit(() => next);
    if (autoStart) void run(target.current ?? '');
  }, [autoStart, commit, initialCount, maxFiles, messages, run]);

  const retry = useCallback((key: string) => {
    commit((current) => patchItem(current, key, { status: 'waiting', error: null }));
    if (target.current) void run(target.current);
  }, [commit, run]);

  const retryAll = useCallback(() => {
    commit((current) => current.map((item) => (item.status === 'failed' ? { ...item, status: 'waiting', error: null } : item)));
    if (target.current) void run(target.current);
  }, [commit, run]);

  const cancel = useCallback((key: string) => {
    commit((current) => current.filter((item) => !(item.key === key && item.status === 'waiting')));
  }, [commit]);

  const setAlt = useCallback((key: string, field: 'altEn' | 'altFr', value: string) => {
    commit((current) => patchItem(current, key, field === 'altEn' ? { altEn: value } : { altFr: value }));
  }, [commit]);

  const reorder = useCallback((keys: string[]) => {
    commit((current) => {
      const index = new Map(current.map((item) => [item.key, item]));
      const ordered = keys.map((key) => index.get(key)).filter((item): item is PhotoItem => Boolean(item));
      const rest = current.filter((item) => !keys.includes(item.key));
      return [...ordered, ...rest];
    });
  }, [commit]);

  const remove = useCallback((key: string) => {
    const url = previews.current[key];
    if (url) URL.revokeObjectURL(url);
    delete previews.current[key];
    delete files.current[key];
    commit((current) => current.filter((item) => item.key !== key));
  }, [commit]);

  useEffect(() => () => {
    for (const url of Object.values(previews.current)) URL.revokeObjectURL(url);
    previews.current = {};
    files.current = {};
  }, []);

  return { items, busy, add, run, setTarget, retry, retryAll, cancel, remove, setAlt, reorder };
};
