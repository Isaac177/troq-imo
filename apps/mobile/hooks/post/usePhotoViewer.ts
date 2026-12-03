import { useCallback, useEffect, useRef, useState } from 'react';
import { useWindowDimensions, type FlatList, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMediaUrl } from '@mungini/ui-native';

export const usePhotoViewer = (startIndex: number, visible: boolean) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const resolve = useMediaUrl();
  const list = useRef<FlatList>(null);
  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    if (visible) setIndex(startIndex);
  }, [visible, startIndex]);

  const onScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width)),
    [width],
  );

  return { resolve, width, height, topInset: insets.top, list, index, onScrollEnd };
};
