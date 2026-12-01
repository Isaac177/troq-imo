export type RealtimeFrame = { room: string; event: string; data: Record<string, unknown> };

export type RealtimeSource = {
  subscribe: (handler: (frame: RealtimeFrame) => void) => () => void;
  join: (room: string) => () => void;
  online: () => boolean;
};

export type RealtimeScope = { source: RealtimeSource; rooms: string[] };
