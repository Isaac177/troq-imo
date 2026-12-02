import { useFonts } from 'expo-font';
import { fontAssets } from '@/theme/fontAssets';

export const useAppFonts = () => {
  const [loaded, error] = useFonts(fontAssets);

  return loaded || error !== null;
};
