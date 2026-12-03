import { useMemo, useRef, useState } from 'react';
import { PanResponder } from 'react-native';

type Options = { initial: number; min: number; max: number };

export const useResizableHeight = ({ initial, min, max }: Options) => {
  const [height, setHeight] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const start = useRef(initial);
  const current = useRef(initial);
  current.current = height;

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          start.current = current.current;
          setDragging(true);
        },
        onPanResponderMove: (_event, gesture) => setHeight(Math.min(max, Math.max(min, start.current + gesture.dy))),
        onPanResponderRelease: () => setDragging(false),
        onPanResponderTerminate: () => setDragging(false),
      }),
    [min, max],
  );

  return { height, dragging, handleProps: responder.panHandlers };
};
