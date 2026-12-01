import { useEffect, useRef } from 'react';

export const useStickToBottom = (signal: number | string) => {
  const container = useRef<HTMLDivElement | null>(null);
  const pinned = useRef(true);

  useEffect(() => {
    const node = container.current;
    if (node && pinned.current) node.scrollTop = node.scrollHeight;
  }, [signal]);

  const onScroll = () => {
    const node = container.current;
    if (node) pinned.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80;
  };

  return { container, onScroll };
};
