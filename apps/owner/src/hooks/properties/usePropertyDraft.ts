import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { createPropertyDraft, discardPropertyDraft, getPropertyDraft, savePropertyDraft, type DraftPhoto } from '@/services/properties/propertyDraft.api';
import { announceDraftsChanged } from '@/utils/properties/draftEvents';

const SAVE_DELAY_MS = 700;

export type DraftSaveState = 'idle' | 'saving' | 'saved' | 'failed';

type Options = {
  ownerId: string;
  paramId: string | null;
  form: Record<string, unknown>;
  hasContent: boolean;
  onRestore: (form: Record<string, unknown>, ownerId: string) => void;
  onReset: () => void;
  onIdChange: (id: string | null) => void;
};

export const usePropertyDraft = ({ ownerId, paramId, form, hasContent, onRestore, onReset, onIdChange }: Options) => {
  const { client } = useSession();
  const [draftId, setDraftId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [state, setState] = useState<DraftSaveState>('idle');
  const [restored, setRestored] = useState(false);
  const idRef = useRef<string | null>(null);
  const ready = useRef(false);
  const loaded = useRef<string | null>(null);
  const justRestored = useRef(false);
  const latest = useRef(form);
  const saved = useRef('');
  const timer = useRef<number | null>(null);
  const creating = useRef<Promise<string | null> | null>(null);
  const callbacks = useRef({ onRestore, onReset, onIdChange, ownerId });
  latest.current = form;
  callbacks.current = { onRestore, onReset, onIdChange, ownerId };

  useEffect(() => {
    if (paramId === null) {
      if (idRef.current) {
        idRef.current = null;
        loaded.current = null;
        setDraftId(null);
        setPhotos([]);
        setRestored(false);
        saved.current = '';
        setState('idle');
        callbacks.current.onReset();
      }
      ready.current = true;
      return;
    }
    if (loaded.current === paramId) {
      ready.current = true;
      return;
    }
    ready.current = false;
    idRef.current = paramId;
    setDraftId(paramId);
    setPhotos([]);
    setRestored(false);
    saved.current = '';
    setState('idle');
    let active = true;
    void getPropertyDraft(client, paramId).then((result) => {
      if (!active) return;
      if (!result.data) {
        idRef.current = null;
        setDraftId(null);
        callbacks.current.onIdChange(null);
        ready.current = true;
        return;
      }
      loaded.current = paramId;
      justRestored.current = true;
      callbacks.current.onRestore(result.data.form, result.data.ownerId);
      saved.current = JSON.stringify(result.data.form);
      setPhotos(result.data.photos);
      setRestored(true);
      ready.current = true;
    }).catch(() => {
      ready.current = true;
    });
    return () => {
      active = false;
    };
  }, [client, paramId]);

  const ensure = useCallback(async (): Promise<string | null> => {
    if (idRef.current) return idRef.current;
    const owner = callbacks.current.ownerId;
    if (!owner) return null;
    if (!creating.current) {
      creating.current = createPropertyDraft(client, owner, latest.current).then((result) => {
        creating.current = null;
        if (!result.data) return null;
        idRef.current = result.data.id;
        loaded.current = result.data.id;
        saved.current = JSON.stringify(latest.current);
        setDraftId(result.data.id);
        callbacks.current.onIdChange(result.data.id);
        announceDraftsChanged();
        return result.data.id;
      });
    }
    return creating.current;
  }, [client]);

  const persist = useCallback(async () => {
    const snapshot = JSON.stringify(latest.current);
    if (snapshot === saved.current) return;
    setState('saving');
    if (!idRef.current) {
      const id = await ensure();
      setState(id ? 'saved' : 'failed');
      return;
    }
    const result = await savePropertyDraft(client, idRef.current, latest.current);
    if (result.error) {
      setState('failed');
      return;
    }
    saved.current = snapshot;
    setState('saved');
    announceDraftsChanged();
  }, [client, ensure]);

  const snapshot = JSON.stringify(form);
  useEffect(() => {
    if (!ready.current) return;
    if (justRestored.current) {
      justRestored.current = false;
      saved.current = snapshot;
      return;
    }
    if (!hasContent) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void persist(), SAVE_DELAY_MS);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [snapshot, hasContent, persist]);

  const flush = useCallback(async () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (hasContent) await persist();
  }, [hasContent, persist]);

  const refreshPhotos = useCallback(async () => {
    if (!idRef.current) return;
    const result = await getPropertyDraft(client, idRef.current);
    if (result.data) setPhotos(result.data.photos);
  }, [client]);

  const forget = useCallback(() => {
    idRef.current = null;
    loaded.current = null;
    saved.current = '';
    setDraftId(null);
    setPhotos([]);
    setRestored(false);
    setState('idle');
    callbacks.current.onIdChange(null);
    announceDraftsChanged();
  }, []);

  const discard = useCallback(async () => {
    const id = idRef.current;
    if (id) await discardPropertyDraft(client, id);
    forget();
  }, [client, forget]);

  return { draftId, getDraftId: () => idRef.current, photos, setPhotos, refreshPhotos, state, restored, ensure, flush, discard, forget };
};
