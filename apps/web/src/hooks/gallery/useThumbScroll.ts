import { useEffect, useRef } from 'react';

export const useThumbScroll = (index: number) => {
  const strip = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = strip.current;
    const target = container?.querySelector<HTMLElement>(`[data-thumb="${index}"]`);
    if (!container || !target) return;
    container.scrollTo({ left: target.offsetLeft - (container.clientWidth - target.clientWidth) / 2, behavior: 'smooth' });
  }, [index]);

  return strip;
};
