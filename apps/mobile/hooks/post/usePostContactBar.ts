import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const usePostContactBar = () => ({ bottomInset: useSafeAreaInsets().bottom });
