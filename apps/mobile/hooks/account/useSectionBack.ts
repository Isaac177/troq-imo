import { useEffect } from 'react';
import { BackHandler } from 'react-native';

export const useSectionBack = (onClose: () => void) => {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);
};
