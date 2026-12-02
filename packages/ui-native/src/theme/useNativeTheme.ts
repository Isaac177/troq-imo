import { useContext } from 'react';
import type { NativeThemeColors } from './NativeThemeColors';
import { NativeThemeContext } from './NativeThemeContext';

export const useNativeTheme = (): NativeThemeColors => {
  const colors = useContext(NativeThemeContext);
  if (!colors) throw new Error('NativeThemeProvider is missing above this component');
  return colors;
};
