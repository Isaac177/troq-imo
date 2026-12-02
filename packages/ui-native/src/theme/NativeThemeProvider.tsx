import type { ReactNode } from 'react';
import type { NativeThemeColors } from './NativeThemeColors';
import { NativeThemeContext } from './NativeThemeContext';

type NativeThemeProviderProps = {
  colors: NativeThemeColors;
  children: ReactNode;
};

export const NativeThemeProvider = ({ colors, children }: NativeThemeProviderProps) => (
  <NativeThemeContext.Provider value={colors}>{children}</NativeThemeContext.Provider>
);
