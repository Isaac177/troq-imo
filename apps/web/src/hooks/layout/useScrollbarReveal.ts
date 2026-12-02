import { useEffect } from 'react';

const HIDE_DELAY = 900;
const ATTRIBUTE = 'data-scrolling';

export const useScrollbarReveal = () => {
  useEffect(() => {
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const onScroll = (event: Event) => {
      const target = event.target instanceof Element ? event.target : document.documentElement;
      target.setAttribute(ATTRIBUTE, '');
      const pending = timers.get(target);
      if (pending) clearTimeout(pending);
      timers.set(target, setTimeout(() => {
        target.removeAttribute(ATTRIBUTE);
        timers.delete(target);
      }, HIDE_DELAY));
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      timers.forEach((timer, element) => {
        clearTimeout(timer);
        element.removeAttribute(ATTRIBUTE);
      });
    };
  }, []);
};
