import type { ReactNode } from 'react';
import { NativeThemeProvider } from './NativeThemeProvider';
import { useNativeThemeRoot } from './useNativeThemeRoot';

type NativeThemeRootProps = {
  children: ReactNode;
};

export const NativeThemeRoot = ({ children }: NativeThemeRootProps) => {
  const { colors } = useNativeThemeRoot();
  return <NativeThemeProvider colors={colors}>{children}</NativeThemeProvider>;
};
