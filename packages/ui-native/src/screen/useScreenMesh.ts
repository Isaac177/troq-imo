import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useNativeThemeRoot } from '../theme/useNativeThemeRoot';

const meshBodyHeight = 280;

export const useScreenMesh = () => {
  const insets = useSafeAreaInsets();
  const colors = useNativeTheme();
  const { scheme } = useNativeThemeRoot();
  const dark = scheme === 'dark';

  return {
    height: meshBodyHeight + insets.top,
    background: colors.background,
    primary: colors.primary,
    accent: colors.accent,
    info: colors.info,
    primaryOpacity: dark ? 0.22 : 0.16,
    accentOpacity: dark ? 0.5 : 0.95,
    infoOpacity: dark ? 0.1 : 0.07,
  };
};
