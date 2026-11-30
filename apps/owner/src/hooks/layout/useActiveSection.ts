import { useEffect, useState, type MouseEvent } from 'react';

const PREFIX = 'section-';
const TOP_GAP = 16;
const READING_LINE = 120;
const BOTTOM_TOLERANCE = 4;

const scrollableAncestor = (element: HTMLElement): HTMLElement | null => {
  let node = element.parentElement;
  while (node) {
    const overflow = window.getComputedStyle(node).overflowY;
    if (overflow === 'auto' || overflow === 'scroll') return node;
    node = node.parentElement;
  }
  return null;
};

const elementsFor = (keys: string[]) => keys
  .map((key) => document.getElementById(`${PREFIX}${key}`))
  .filter((element): element is HTMLElement => element !== null);

export const useActiveSection = (keys: string[]) => {
  const [active, setActive] = useState(keys[0] ?? '');
  const signature = keys.join('|');

  useEffect(() => {
    const elements = elementsFor(keys);
    const first = elements[0];
    const last = elements[elements.length - 1];
    if (!first || !last) return;
    const container = scrollableAncestor(first);
    const update = () => {
      const top = container ? container.getBoundingClientRect().top : 0;
      const line = top + READING_LINE;
      let current = first.id;
      elements.forEach((element) => {
        if (element.getBoundingClientRect().top <= line) current = element.id;
      });
      const atBottom = container
        ? container.scrollTop + container.clientHeight >= container.scrollHeight - BOTTOM_TOLERANCE
        : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE;
      if (atBottom) current = last.id;
      setActive(current.slice(PREFIX.length));
    };
    const target: EventTarget = container ?? window;
    update();
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [signature]);

  const jump = (key: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(`${PREFIX}${key}`);
    if (!target) return;
    const container = scrollableAncestor(target);
    if (!container) return;
    const top = target.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - TOP_GAP;
    container.scrollTo({ top, behavior: 'smooth' });
    setActive(key);
  };

  return { isActive: (key: string) => active === key, jump };
};
