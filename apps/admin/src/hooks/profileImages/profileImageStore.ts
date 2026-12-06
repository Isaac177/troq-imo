import type { SessionClient } from '@mungini/session';
import { fetchProfileImages } from '@/services/profileImages/directory.api';

export type ProfileImageKind = 'owner' | 'user';

const BATCH_DELAY = 25;
const BATCH_SIZE = 100;

const cache = new Map<string, string | null>();
const pending = new Map<string, { kind: ProfileImageKind; id: string }>();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;
let activeClient: SessionClient | null = null;

export const imageKey = (kind: ProfileImageKind, id: string) => `${kind}:${id}`;

export const subscribeProfileImages = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const readProfileImage = (key: string): string | null => cache.get(key) ?? null;

const notify = () => listeners.forEach((listener) => listener());

const flush = async () => {
  timer = null;
  const client = activeClient;
  const batch = Array.from(pending.values()).slice(0, BATCH_SIZE);
  batch.forEach((item) => pending.delete(imageKey(item.kind, item.id)));
  if (!client || batch.length === 0) return;
  const ownerIds = batch.filter((item) => item.kind === 'owner').map((item) => item.id);
  const userIds = batch.filter((item) => item.kind === 'user').map((item) => item.id);
  const found = await fetchProfileImages(client, ownerIds, userIds).catch(() => null);
  ownerIds.forEach((id) => cache.set(imageKey('owner', id), found?.owners[id] ?? null));
  userIds.forEach((id) => cache.set(imageKey('user', id), found?.users[id] ?? null));
  notify();
  if (pending.size > 0) schedule();
};

const schedule = () => {
  if (timer === null) timer = setTimeout(() => void flush(), BATCH_DELAY);
};

export const requestProfileImage = (client: SessionClient, kind: ProfileImageKind, id: string) => {
  const key = imageKey(kind, id);
  if (cache.has(key) || pending.has(key)) return;
  activeClient = client;
  pending.set(key, { kind, id });
  schedule();
};
