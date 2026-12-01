import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

type Options = { count: number; index: number; onIndexChange: (index: number) => void };

const DISTANCE_RATIO = 0.18;
const FLICK_SPEED = 0.45;
const WHEEL_THRESHOLD = 50;
const WHEEL_COOLDOWN_MS = 380;
const CLICK_SLOP = 6;

export const useCarousel = ({ count, index, onIndexChange }: Options) => {
  const surface = useRef<HTMLDivElement | null>(null);
  const start = useRef({ x: 0, time: 0, active: false });
  const moved = useRef(false);
  const wheel = useRef({ total: 0, locked: 0 });
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const clamp = (value: number) => Math.min(count - 1, Math.max(0, value));
  const goTo = (value: number) => onIndexChange(clamp(value));

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    start.current = { x: event.clientX, time: performance.now(), active: true };
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current.active) return;
    const delta = event.clientX - start.current.x;
    if (Math.abs(delta) > CLICK_SLOP) {
      moved.current = true;
      setDragging(true);
    }
    const atEdge = (index === 0 && delta > 0) || (index === count - 1 && delta < 0);
    setDragX(atEdge ? delta * 0.3 : delta);
  };

  const finish = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current.active) return;
    start.current.active = false;
    const width = event.currentTarget.clientWidth || 1;
    const delta = event.clientX - start.current.x;
    const speed = Math.abs(delta) / Math.max(1, performance.now() - start.current.time);
    if (Math.abs(delta) > width * DISTANCE_RATIO || (speed > FLICK_SPEED && Math.abs(delta) > 24)) goTo(index + (delta < 0 ? 1 : -1));
    setDragging(false);
    setDragX(0);
  };

  useEffect(() => {
    const node = surface.current;
    if (!node) return undefined;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now < wheel.current.locked) return;
      wheel.current.total += event.deltaX;
      if (Math.abs(wheel.current.total) < WHEEL_THRESHOLD) return;
      onIndexChange(Math.min(count - 1, Math.max(0, index + (wheel.current.total > 0 ? 1 : -1))));
      wheel.current = { total: 0, locked: now + WHEEL_COOLDOWN_MS };
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [count, index, onIndexChange]);

  return {
    surface,
    dragX,
    dragging,
    didDrag: () => moved.current,
    next: () => goTo(index + 1),
    previous: () => goTo(index - 1),
    goTo,
    handlers: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish },
  };
};
