import { extendedApi } from '../apiExtensions';
import { newActivitySessionId } from './sessionId';
import type { ActivityConfig, ActivityEvent } from './types';

const MAX_BATCH = 50;
const FLUSH_DELAY_MS = 5000;
const MAX_QUEUE = 200;
const IDLE_SESSION_MS = 30 * 60 * 1000;

type Queued = { sessionId: string; event: ActivityEvent };

type TrackerState = {
  config: ActivityConfig | null;
  sessionId: string | null;
  lastEventAt: number;
  queue: Queued[];
  timer: ReturnType<typeof setTimeout> | null;
  sending: boolean;
};

const state: TrackerState = { config: null, sessionId: null, lastEventAt: 0, queue: [], timer: null, sending: false };

const currentSession = () => {
  const now = Date.now();
  if (!state.sessionId || now - state.lastEventAt > IDLE_SESSION_MS) state.sessionId = newActivitySessionId();
  state.lastEventAt = now;
  return state.sessionId;
};

const schedule = () => {
  if (state.timer) return;
  state.timer = setTimeout(() => {
    state.timer = null;
    void flushActivity();
  }, FLUSH_DELAY_MS);
};

const takeBatch = () => {
  const first = state.queue[0];
  if (!first) return [];
  let size = 0;
  while (size < MAX_BATCH && state.queue[size]?.sessionId === first.sessionId) size += 1;
  return state.queue.splice(0, size);
};

export const configureActivity = (config: ActivityConfig | null) => {
  state.config = config;
  if (config && state.queue.length > 0) schedule();
};

export const trackActivity = (event: ActivityEvent) => {
  state.queue.push({ sessionId: currentSession(), event: { ...event, occurredAt: event.occurredAt ?? new Date().toISOString() } });
  if (state.queue.length > MAX_QUEUE) state.queue.splice(0, state.queue.length - MAX_QUEUE);
  if (state.queue.length >= MAX_BATCH) void flushActivity();
  else schedule();
};

export const flushActivity = async () => {
  const config = state.config;
  if (!config || state.sending || state.queue.length === 0) return;
  state.sending = true;
  const batch = takeBatch();
  const sessionId = batch[0]?.sessionId;
  try {
    if (sessionId) {
      await extendedApi(config.client).POST('/api/public/activity/events', {
        body: { deviceId: config.deviceId, sessionId, events: batch.map((item) => item.event) },
      });
    }
  } catch {
    state.queue.unshift(...batch);
    if (state.queue.length > MAX_QUEUE) state.queue.splice(MAX_QUEUE);
  } finally {
    state.sending = false;
    if (state.queue.length > 0) schedule();
  }
};
