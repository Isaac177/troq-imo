import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { createAd, getOffer, runPostAction, updateAd } from '@/services/posts/posts.api';
import type { Post, PostCreateBody, PostUpdateBody } from '@/types/posts/posts';
import { announceDraftsChanged } from '@/utils/properties/draftEvents';

const SAVE_DELAY_MS = 700;
const VERSION_CONFLICT = 'OFFER_VERSION_CONFLICT';

export type PostDraftSaveState = 'idle' | 'saving' | 'saved' | 'failed';

type Options = {
  ownerId: string;
  paramId: string | null;
  snapshot: string;
  hasContent: boolean;
  buildCreate: () => PostCreateBody | null;
  buildUpdate: (draft: Post) => Omit<PostUpdateBody, 'expectedVersion'>;
  onRestore: (post: Post) => void;
  onIdChange: (id: string | null) => void;
};

export const usePostDraft = ({ ownerId, paramId, snapshot, hasContent, buildCreate, buildUpdate, onRestore, onIdChange }: Options) => {
  const { client } = useSession();
  const [post, setPost] = useState<Post | null>(null);
  const [state, setState] = useState<PostDraftSaveState>('idle');
  const [restored, setRestored] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const postRef = useRef<Post | null>(null);
  const saved = useRef('');
  const skipNext = useRef(false);
  const timer = useRef<number | null>(null);
  const creating = useRef<Promise<string | null> | null>(null);
  const latest = useRef({ ownerId, snapshot, buildCreate, buildUpdate, onRestore, onIdChange });
  latest.current = { ownerId, snapshot, buildCreate, buildUpdate, onRestore, onIdChange };

  const adopt = useCallback((next: Post | null) => {
    postRef.current = next;
    setPost(next);
  }, []);

  useEffect(() => {
    if (!paramId) {
      if (postRef.current) {
        adopt(null);
        setRestored(false);
        setState('idle');
      }
      return;
    }
    if (postRef.current?.id === paramId) return;
    let active = true;
    void getOffer(client, paramId).then((result) => {
      if (!active) return;
      if (!result.data || result.data.status !== 'DRAFT') {
        latest.current.onIdChange(null);
        return;
      }
      skipNext.current = true;
      adopt(result.data);
      latest.current.onRestore(result.data);
      setRestored(true);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, paramId, adopt]);

  const ensure = useCallback(async (): Promise<string | null> => {
    if (postRef.current) return postRef.current.id;
    const body = latest.current.buildCreate();
    if (!body || !latest.current.ownerId) return null;
    if (!creating.current) {
      creating.current = createAd(client, latest.current.ownerId, body).then((result) => {
        creating.current = null;
        if (!result.data) {
          setError(result.error);
          return null;
        }
        adopt(result.data);
        saved.current = latest.current.snapshot;
        latest.current.onIdChange(result.data.id);
        announceDraftsChanged();
        return result.data.id;
      });
    }
    return creating.current;
  }, [client, adopt]);

  const reload = useCallback(async () => {
    const current = postRef.current;
    if (!current) return;
    const result = await getOffer(client, current.id);
    if (result.data) adopt(result.data);
  }, [client, adopt]);

  const persist = useCallback(async () => {
    const snap = latest.current.snapshot;
    if (snap === saved.current) return;
    setState('saving');
    if (!postRef.current) {
      const id = await ensure();
      setState(id ? 'saved' : 'failed');
      return;
    }
    const send = async () => {
      const current = postRef.current;
      if (!current) return { data: null, error: null };
      return updateAd(client, current.ownerId, current.id, { ...latest.current.buildUpdate(current), expectedVersion: current.version });
    };
    let result = await send();
    if (result.error === VERSION_CONFLICT) {
      await reload();
      result = await send();
    }
    if (result.error || !result.data) {
      setError(result.error);
      setState('failed');
      return;
    }
    setError(null);
    adopt(result.data);
    saved.current = snap;
    setState('saved');
    announceDraftsChanged();
  }, [client, ensure, reload, adopt]);

  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false;
      saved.current = snapshot;
      return;
    }
    if (!hasContent && !postRef.current) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void persist(), SAVE_DELAY_MS);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [snapshot, hasContent, persist]);

  const flush = useCallback(async () => {
    if (timer.current) window.clearTimeout(timer.current);
    await persist();
    return postRef.current;
  }, [persist]);

  const discard = useCallback(async () => {
    const current = postRef.current;
    if (!current) return;
    await runPostAction(client, current.ownerId, current.id, 'remove', current.version);
    adopt(null);
    saved.current = '';
    setRestored(false);
    setState('idle');
    latest.current.onIdChange(null);
    announceDraftsChanged();
  }, [client, adopt]);

  const getDraftId = useCallback(() => postRef.current?.id ?? null, []);

  return { post, draftId: post?.id ?? null, getDraftId, state, restored, error, ensure, reload, flush, discard };
};

export type PostDraftView = ReturnType<typeof usePostDraft>;
