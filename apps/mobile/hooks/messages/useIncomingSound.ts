import { useCallback } from 'react';
import { useAudioPlayer } from 'expo-audio';

const source = require('@/assets/sounds/notification.wav');

export const useIncomingSound = () => {
  const player = useAudioPlayer(source);

  return useCallback(() => {
    try {
      void player.seekTo(0);
      player.play();
    } catch {
      return;
    }
  }, [player]);
};
