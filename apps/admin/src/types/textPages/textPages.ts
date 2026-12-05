export type TextPageView = {
  slug: string;
  titleEn: string;
  titleFr: string;
  bodyEn: string;
  bodyFr: string;
  updatedAt: string;
};

export type TextPageDraft = Omit<TextPageView, 'slug' | 'updatedAt'>;

export type TextPageField = keyof TextPageDraft;

export type TextPagePage = { items: TextPageView[]; total: number; page: number; pageSize: number };

export type RequestResult<T> = { data: T | null; error: string | null };
