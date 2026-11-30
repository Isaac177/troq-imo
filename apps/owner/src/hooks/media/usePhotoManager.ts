import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useLocalPhotoQueue } from '@/hooks/media/useLocalPhotoQueue';
import { useImageSelection } from '@/hooks/media/useImageSelection';
import { moveBy, moveTo, storedOrder } from '@/utils/media/photoOrder';
import type { PhotoItem } from '@/utils/media/photoQueue';
import type { PhotoManagerLabels, PhotoManagerView, PhotoUploadPayload, PhotoUploadResult, StoredPhoto } from '@/types/media/media';

type Options = {
  mode: 'deferred' | 'immediate';
  maxFiles: number;
  stored?: StoredPhoto[];
  targetId?: string;
  upload: (payload: PhotoUploadPayload) => Promise<PhotoUploadResult>;
  onUploaded?: (result: PhotoUploadResult) => Promise<void> | void;
  onRemoveStored?: (id: string) => Promise<string | null>;
  onSetCoverStored?: (id: string) => Promise<string | null>;
  onReorderStored?: (ids: string[]) => Promise<string | null>;
  onUpdateAltStored?: (id: string, altEn: string, altFr: string) => Promise<string | null>;
};

const storedKey = (id: string) => `stored-${id}`;

export const usePhotoManager = (options: Options): PhotoManagerView => {
  const { t } = useTranslation('ownerMedia');
  const translate = t as unknown as (key: string) => string;
  const labels: PhotoManagerLabels = {
    dropTitle: translate('dropTitle'), dropHint: translate('dropHint'), dropRules: translate('dropRules'), choose: translate('choose'),
    cover: translate('cover'), setCover: translate('setCover'), remove: translate('remove'), editAlt: translate('editAlt'),
    altTitle: translate('altTitle'), altDescription: translate('altDescription'), altEn: translate('altEn'), altFr: translate('altFr'), altSave: translate('altSave'), altCancel: translate('altCancel'),
    select: translate('select'), selectAll: translate('selectAll'), clearSelection: translate('clearSelection'), selected: translate('selected'),
    removeSelected: translate('removeSelected'), moveLeft: translate('moveLeft'), moveRight: translate('moveRight'),
    waiting: translate('waiting'), uploading: translate('uploading'), done: translate('done'), failed: translate('failed'), invalid: translate('invalid'),
    retry: translate('retry'), retryAll: translate('retryAll'), cancel: translate('cancel'), summary: translate('uploaded'), empty: translate('empty'),
    limitReached: translate('limitReached'), reuse: translate('reuse'), reuseTitle: translate('reuseTitle'), reuseEmpty: translate('reuseEmpty'),
    reuseConfirm: translate('reuseConfirm'), reuseClose: translate('reuseClose'), uploadingNow: translate('uploadingNow'),
  };
  const [notice, setNotice] = useState<string | null>(null);
  const [altTarget, setAltTarget] = useState<PhotoItem | null>(null);
  const [altDraft, setAltDraft] = useState({ altEn: '', altFr: '' });
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [reuseOpen, setReuseOpen] = useState(false);

  const queue = useLocalPhotoQueue({
    maxFiles: options.maxFiles,
    initialCount: options.stored?.length ?? 0,
    autoStart: options.mode === 'immediate',
    messages: { invalidType: translate('errorType'), invalidSize: translate('errorSize'), unreadable: translate('errorUpload') },
    upload: options.upload,
    onUploaded: async (result) => {
      setNotice(null);
      if (options.onUploaded) await options.onUploaded(result);
    },
  });

  useEffect(() => {
    if (options.targetId) queue.setTarget(options.targetId);
  }, [options.targetId, queue.setTarget]);

  const storedItems: PhotoItem[] = useMemo(() => (options.stored ?? []).map((photo) => ({
    key: storedKey(photo.id),
    id: photo.id,
    source: 'stored',
    url: photo.url,
    fileName: photo.fileName,
    sizeBytes: photo.sizeBytes,
    altEn: photo.altEn,
    altFr: photo.altFr,
    isCover: photo.isCover,
    status: photo.status === 'REJECTED' ? 'failed' : 'done',
    error: photo.status === 'REJECTED' ? labels.invalid : null,
  })), [options.stored, labels.invalid]);

  useEffect(() => {
    for (const item of queue.items) {
      if (item.id && storedItems.some((stored) => stored.id === item.id)) queue.remove(item.key);
    }
  }, [queue.items, storedItems, queue.remove]);

  const items = options.mode === 'deferred' ? queue.items : [...storedItems, ...queue.items];
  const selection = useImageSelection(items);

  const fail = (code: string | null) => setNotice(code ? translate('errorGeneric') : null);

  const addFiles = useCallback((files: File[]) => {
    setNotice(null);
    queue.add(files);
  }, [queue.add]);

  const remove = useCallback((key: string) => {
    const item = items.find((entry) => entry.key === key);
    if (!item) return;
    if (item.source === 'local') {
      queue.remove(key);
      return;
    }
    if (!item.id || !options.onRemoveStored) return;
    void options.onRemoveStored(item.id).then(async (error) => {
      if (error) fail(error);
      else {
        setNotice(translate('removed'));
        if (options.onUploaded) await options.onUploaded({});
      }
    });
  }, [items, options.onRemoveStored, options.onUploaded, queue.remove, translate]);

  const setCover = useCallback((key: string) => {
    const item = items.find((entry) => entry.key === key);
    if (!item) return;
    if (item.source === 'local' && !item.id) {
      const order = [key, ...items.filter((entry) => entry.source === 'local').map((entry) => entry.key).filter((value) => value !== key)];
      queue.reorder(order);
      return;
    }
    if (!item.id || !options.onSetCoverStored) return;
    void options.onSetCoverStored(item.id).then(async (error) => {
      if (error) fail(error);
      else {
        setNotice(translate('coverSet'));
        if (options.onUploaded) await options.onUploaded({});
      }
    });
  }, [items, options.onSetCoverStored, options.onUploaded, queue.reorder, translate]);

  const applyOrder = useCallback((next: PhotoItem[]) => {
    const localKeys = next.filter((entry) => entry.source === 'local').map((entry) => entry.key);
    queue.reorder(localKeys);
    const ids = storedOrder(next);
    if (ids.length > 0 && options.onReorderStored) {
      void options.onReorderStored(ids).then(async (error) => {
        if (error) fail(error);
        else {
          setNotice(translate('orderSaved'));
          if (options.onUploaded) await options.onUploaded({});
        }
      });
    }
  }, [options.onReorderStored, options.onUploaded, queue.reorder, translate]);

  const move = useCallback((key: string, delta: number) => {
    const item = items.find((entry) => entry.key === key);
    const neighbour = items[items.findIndex((entry) => entry.key === key) + delta];
    if (!item || !neighbour || item.source !== neighbour.source) return;
    applyOrder(moveBy(items, key, delta));
  }, [items, applyOrder]);

  const dropOn = useCallback((key: string) => {
    if (!dragKey) return;
    const from = items.find((entry) => entry.key === dragKey);
    const to = items.find((entry) => entry.key === key);
    if (from && to && from.source === to.source) applyOrder(moveTo(items, dragKey, key));
    setDragKey(null);
  }, [dragKey, items, applyOrder]);

  const removeMany = useCallback((keys: string[]) => {
    for (const key of keys) remove(key);
    selection.clear();
  }, [remove, selection]);

  const openAlt = useCallback((key: string) => {
    const item = items.find((entry) => entry.key === key);
    if (!item) return;
    setAltTarget(item);
    setAltDraft({ altEn: item.altEn, altFr: item.altFr });
  }, [items]);

  const saveAlt = useCallback(() => {
    if (!altTarget) return;
    if (altTarget.source === 'local') {
      queue.setAlt(altTarget.key, 'altEn', altDraft.altEn);
      queue.setAlt(altTarget.key, 'altFr', altDraft.altFr);
      setAltTarget(null);
      return;
    }
    if (!altTarget.id || !options.onUpdateAltStored) {
      setAltTarget(null);
      return;
    }
    void options.onUpdateAltStored(altTarget.id, altDraft.altEn, altDraft.altFr).then(async (error) => {
      setAltTarget(null);
      if (error) fail(error);
      else {
        setNotice(translate('altSaved'));
        if (options.onUploaded) await options.onUploaded({});
      }
    });
  }, [altTarget, altDraft, options.onUpdateAltStored, options.onUploaded, queue.setAlt, translate]);

  return {
    items, labels, total: items.length,
    summary: { total: items.length, done: items.filter((item) => item.status === 'done').length, failed: items.filter((item) => item.status === 'failed' || item.status === 'invalid').length, uploading: items.filter((item) => item.status === 'uploading').length, waiting: items.filter((item) => item.status === 'waiting').length },
    limit: options.maxFiles, busy: queue.busy,
    selectionMode: selection.selected.length > 0, selected: selection.selected, allSelected: selection.allSelected,
    altTarget, altDraft, dragKey, reuseOpen, setReuseOpen,
    start: async (targetId: string) => {
      queue.setTarget(targetId);
      return queue.run(targetId);
    },
    addFiles, remove,
    removeSelected: () => removeMany(selection.selected),
    retry: queue.retry, retryAll: queue.retryAll, cancel: queue.cancel,
    setCover, move, dropOn, setDragKey,
    toggleSelect: selection.toggle, selectAll: selection.selectAll, clearSelection: selection.clear,
    openAlt, closeAlt: () => setAltTarget(null),
    setAltDraft: (field, value) => setAltDraft((current) => ({ ...current, [field]: value })),
    saveAlt, notice,
  };
};
