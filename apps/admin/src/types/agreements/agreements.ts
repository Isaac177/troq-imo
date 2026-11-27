export type AgreementStatus = 'DRAFT' | 'PUBLISHED' | 'RETIRED';

export type AgreementAction = 'publish' | 'retire';

export type AgreementView = {
  id: string;
  agreementCode: string;
  version: number;
  status: AgreementStatus;
  titleEn: string;
  titleFr: string;
  bodyEn: string;
  bodyFr: string;
  publishedAt: string | null;
  updatedAt: string;
};

export type AgreementPage = {
  items: AgreementView[];
  total: number;
  page: number;
  pageSize: number;
};

export type AgreementDraftInput = {
  titleEn: string;
  titleFr: string;
  bodyEn: string;
  bodyFr: string;
};

export type AgreementDraftField = keyof AgreementDraftInput;

export type RequestResult<T> = { data: T | null; error: string | null };
