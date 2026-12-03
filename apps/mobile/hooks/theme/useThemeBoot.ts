import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { readThemePreference } from '@/storage/themePreference';

export const useThemeBoot = () => {
  useEffect(() => {
    let active = true;
    void readThemePreference().then((value) => {
      if (active && value) Appearance.setColorScheme(value);
    });
    return () => {
      active = false;
    };
  }, []);
};
