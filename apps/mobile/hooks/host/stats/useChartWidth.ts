import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

export const useChartWidth = () => {
  const [width, setWidth] = useState(0);
  return { width, onLayout: (event: LayoutChangeEvent) => setWidth(Math.round(event.nativeEvent.layout.width)) };
};
