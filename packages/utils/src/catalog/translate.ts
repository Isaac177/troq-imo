export type TranslateParams = Record<string, string | number>;

export type Translate = (key: string, params?: TranslateParams) => string;

export const translateOr = (translate: Translate, key: string, fallback: string, params?: TranslateParams): string => {
  const text = translate(key, params);
  return text === '' || text === key ? fallback : text;
};
