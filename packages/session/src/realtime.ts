export type RealtimeEvent = { room: string; event: string; data: Record<string, unknown> };

type Handler = (event: RealtimeEvent) => void;

export type Realtime = {
  start: () => void;
  stop: () => void;
  subscribe: (handler: Handler) => () => void;
  join: (room: string) => () => void;
  online: () => boolean;
};

type Options = { url: () => Promise<string | null> };

const RESYNC: RealtimeEvent = { room: '', event: 'resync', data: {} };
const MIN_DELAY = 1000;
const MAX_DELAY = 30000;
const PING_MS = 25000;

export const createRealtime = (options: Options): Realtime => {
  const handlers = new Set<Handler>();
  const rooms = new Map<string, number>();
  let socket: WebSocket | null = null;
  let wanted = false;
  let ready = false;
  let delay = MIN_DELAY;
  let retry: ReturnType<typeof setTimeout> | null = null;
  let ping: ReturnType<typeof setInterval> | null = null;

  const emit = (event: RealtimeEvent) => handlers.forEach((handler) => handler(event));
  const send = (message: Record<string, string>) => {
    if (socket && ready) socket.send(JSON.stringify(message));
  };

  const clearTimers = () => {
    if (retry) clearTimeout(retry);
    if (ping) clearInterval(ping);
    retry = null;
    ping = null;
  };

  const schedule = () => {
    if (!wanted || retry) return;
    retry = setTimeout(() => {
      retry = null;
      void connect();
    }, delay);
    delay = Math.min(delay * 2, MAX_DELAY);
  };

  const onMessage = (raw: unknown) => {
    if (typeof raw !== 'string') return;
    let message: { type?: string; room?: string; event?: string; data?: Record<string, unknown> };
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if (message.type === 'event' && message.room && message.event) emit({ room: message.room, event: message.event, data: message.data ?? {} });
    if (message.type === 'resync') emit(RESYNC);
  };

  const connect = async () => {
    if (!wanted || socket) return;
    const url = await options.url();
    if (!wanted || socket) return;
    if (!url) {
      schedule();
      return;
    }
    const current = new WebSocket(url);
    socket = current;
    current.onopen = () => {
      ready = true;
      delay = MIN_DELAY;
      rooms.forEach((_, room) => send({ type: 'join', room }));
      ping = setInterval(() => send({ type: 'ping' }), PING_MS);
      emit(RESYNC);
    };
    current.onmessage = (message) => onMessage(message.data);
    current.onclose = () => {
      if (socket === current) socket = null;
      ready = false;
      clearTimers();
      schedule();
    };
    current.onerror = () => current.close();
  };

  return {
    start: () => {
      wanted = true;
      void connect();
    },
    stop: () => {
      wanted = false;
      clearTimers();
      socket?.close();
      socket = null;
      ready = false;
    },
    subscribe: (handler) => {
      handlers.add(handler);
      return () => {
        handlers.delete(handler);
      };
    },
    join: (room) => {
      const count = rooms.get(room) ?? 0;
      rooms.set(room, count + 1);
      if (count === 0) send({ type: 'join', room });
      return () => {
        const left = (rooms.get(room) ?? 1) - 1;
        if (left > 0) {
          rooms.set(room, left);
          return;
        }
        rooms.delete(room);
        send({ type: 'leave', room });
      };
    },
    online: () => ready,
  };
};
