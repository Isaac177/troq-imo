import { useState } from 'react';
import { useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

export const usePostGallery = () => {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return {
    width,
    index,
    onScrollEnd: (event: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width)),
  };
};
