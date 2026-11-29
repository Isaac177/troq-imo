export type BadgeTone = 'success' | 'warning' | 'muted' | 'danger';
export type FieldBadge = { text: string; tone: BadgeTone };

const PATHS: Record<string, string> = {
  price: 'price', area: 'areaSqm', plotArea: 'plotAreaSqm', bedrooms: 'bedrooms', bathrooms: 'bathrooms', rooms: 'rooms',
  documentType: 'documentType', propertyType: 'propertyType', addressLine: 'addressLine',
};

export const evidencePath = (formKey: string) => PATHS[formKey] ?? formKey;

export const sameValue = (left: string, right: string) => {
  const a = left.trim();
  const b = right.trim();
  if (a === b) return true;
  const x = Number(a);
  const y = Number(b);
  return a !== '' && b !== '' && Number.isFinite(x) && Number.isFinite(y) && x === y;
};

type Item = { fieldPath: string; value: string; source: string; status: string; needsConfirmation: boolean };

export const pickBadge = (items: Item[], formKey: string, current: string, text: (key: string) => string): FieldBadge | null => {
  const path = evidencePath(formKey);
  const item = [...items].reverse().find((candidate) => candidate.fieldPath === path);
  if (!item) return null;
  if (item.status === 'REJECTED') return { text: text('badgeRejected'), tone: 'danger' };
  if (item.status === 'REPLACED') return { text: text('badgeReplaced'), tone: 'success' };
  if (!sameValue(item.value, current)) return { text: text('badgeEdited'), tone: 'muted' };
  if (item.status === 'CONFIRMED') return { text: text('badgeConfirmed'), tone: 'success' };
  if (item.needsConfirmation) return { text: text('badgePhotoToConfirm'), tone: 'warning' };
  return { text: `${text('badgeAssistant')}: ${text(`sources.${item.source}`)}`, tone: 'muted' };
};
