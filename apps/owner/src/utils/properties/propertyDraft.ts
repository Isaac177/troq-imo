export type PropertyDraft = Record<string, unknown>;

const read = (key: string): PropertyDraft | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as PropertyDraft : null;
  } catch {
    return null;
  }
};

const write = (key: string, value: PropertyDraft) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const clear = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {}
};

export const propertyDraftKey = (ownerId: string) => `mungini.property-draft.${ownerId}`;

export const readPropertyDraft = read;
export const writePropertyDraft = write;
export const clearPropertyDraft = clear;
