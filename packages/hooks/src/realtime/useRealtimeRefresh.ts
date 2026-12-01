import { useEffect, useRef, useState } from 'react';
import type { RealtimeFrame, RealtimeScope } from './types';

const DEBOUNCE_MS = 150;

export const useRealtimeRefresh = (
  scope: RealtimeScope | undefined,
  events: string[],
  refresh: () => void,
  accept?: (frame: RealtimeFrame) => boolean,
) => {
  const latest = useRef(refresh);
  latest.current = refresh;
  const filter = useRef(accept);
  filter.current = accept;
  const eventKey = events.join('|');
  const roomKey = scope?.rooms.join('|') ?? '';
  const source = scope?.source;

  useEffect(() => {
    if (!source) return;
    const names = eventKey.split('|');
    const leaves = roomKey ? roomKey.split('|').map((room) => source.join(room)) : [];
    let timer: ReturnType<typeof setTimeout> | null = null;
    const stop = source.subscribe((frame) => {
      const relevant = frame.event === 'resync' || (names.includes(frame.event) && (filter.current?.(frame) ?? true));
      if (!relevant) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => latest.current(), DEBOUNCE_MS);
    });
    return () => {
      stop();
      leaves.forEach((leave) => leave());
      if (timer) clearTimeout(timer);
    };
  }, [source, eventKey, roomKey]);

  return Boolean(source);
};

export const useRealtimeTick = (scope: RealtimeScope | undefined, events: string[]) => {
  const [tick, setTick] = useState(0);
  useRealtimeRefresh(scope, events, () => setTick((value) => value + 1));
  return tick;
};
