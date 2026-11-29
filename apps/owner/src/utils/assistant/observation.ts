export type PhotoObservation = {
  room: string;
  condition: string;
  features: string[];
  issues: string[];
  descriptionEn: string;
  descriptionFr: string;
  confidence: number | null;
};

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '') : []);
const text = (value: unknown) => (typeof value === 'string' ? value : '');

export const parseObservation = (value: unknown): PhotoObservation => {
  const source = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const confidence = typeof source.confidence === 'number' && Number.isFinite(source.confidence) ? Math.min(1, Math.max(0, source.confidence)) : null;
  return {
    room: text(source.room) || 'other',
    condition: text(source.condition) || 'unknown',
    features: strings(source.features),
    issues: strings(source.quality_issues),
    descriptionEn: text(source.description_en),
    descriptionFr: text(source.description_fr),
    confidence,
  };
};
