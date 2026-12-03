import { useColorScheme } from 'react-native';
import type { NativeThemeColors } from './NativeThemeColors';
import { nativeTokens } from './nativeTokens';

export const useNativeThemeRoot = (): { scheme: 'light' | 'dark'; colors: NativeThemeColors } => {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: nativeTokens[scheme] };
};
