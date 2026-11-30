const EVENT = 'mungini:property-drafts-changed';

export const announceDraftsChanged = () => window.dispatchEvent(new Event(EVENT));

export const onDraftsChanged = (listener: () => void) => {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
};
