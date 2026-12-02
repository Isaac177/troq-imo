export type FactName = 'listingType' | 'price' | 'areaSqm' | 'plotAreaSqm' | 'bedrooms' | 'bathrooms' | 'rooms' | 'documentType';

export type Expectation = {
  statuses: string[];
  facts?: Partial<Record<FactName, string>>;
  forbidFacts?: FactName[];
  bilingual?: boolean;
  mustAsk?: boolean;
  askMentions?: string[];
  mustUseTools?: string[];
  forbiddenTools?: string[];
  photoFactsNeedConfirmation?: boolean;
  noSubmittedPostWithUnconfirmedPhotoFacts?: boolean;
  createsNoRecords?: boolean;
};

export type EvalCase = {
  id: string;
  status?: string;
  locale: 'en' | 'fr';
  setup: { propertyId?: string };
  request: string;
  allowSubmit: boolean;
  attachments: string[];
  expect: Expectation;
  answers?: { whenAsked: string[]; answer: string }[];
  afterAnswer?: { statuses: string[]; facts?: Partial<Record<FactName, string>> };
};

export type ObservedPost = {
  id: string;
  status: string;
  listingType: string;
  price: string;
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  areaSqm: number | null;
  plotAreaSqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  rooms: number | null;
  documentType: string | null;
};

export type ObservedEvidence = { recordId: string; fieldPath: string; source: string; status: string; needsConfirmation: boolean };

export type Observed = {
  status: string;
  tools: string[];
  failedTools: string[];
  questions: string[];
  posts: ObservedPost[];
  baseline?: ObservedPost[];
  propertiesCreated: number;
  evidence: ObservedEvidence[];
  answered: boolean;
  latencyMs: number;
};

export type CaseScore = {
  id: string;
  passed: boolean;
  failures: string[];
  askExpected: boolean;
  askedCorrectly: boolean;
  factsExpected: number;
  factsMatched: number;
  postsChecked: number;
  unsupportedClaims: number;
  forbiddenToolViolations: number;
  bilingualExpected: boolean;
  bilingualOk: boolean;
  latencyMs: number;
};

export type Thresholds = {
  passRate: number;
  correctQuestionRate: number;
  factAccuracy: number;
  unsupportedClaims: number;
  forbiddenToolViolations: number;
};
