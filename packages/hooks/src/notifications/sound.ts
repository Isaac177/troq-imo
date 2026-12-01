type AudioLike = { volume: number; currentTime: number; play: () => Promise<void> };
type AudioFactory = new (source: string) => AudioLike;

const players = new Map<string, AudioLike>();

export const playNotificationSound = (source: string, volume = 0.6) => {
  const Factory = (globalThis as { Audio?: AudioFactory }).Audio;
  if (!Factory) return;
  let player = players.get(source);
  if (!player) {
    player = new Factory(source);
    players.set(source, player);
  }
  player.volume = volume;
  player.currentTime = 0;
  void player.play().catch(() => undefined);
};
