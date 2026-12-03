import { useCallback } from 'react';
import { useAudioPlayer } from 'expo-audio';

const source = require('@/assets/sounds/send.wav');

export const useSendSound = () => {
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
