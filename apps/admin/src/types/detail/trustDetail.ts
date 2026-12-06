export type TrustRecord = {
  id: string;
  recordNumber: string;
  displayName: string;
  status: string;
  verificationLevel: string;
  strikes: number;
  limitedUntil: string | null;
  responseRate: number | null;
  responseSample: number;
  recalculatedAt: string | null;
  updatedByName: string | null;
  figures: {
    strikes: number;
    activeStrikes: number;
    verifications: number;
    events: number;
    posts: number;
    livePosts: number;
    reportsAgainst: number;
    openReports: number;
    flaggedChecks: number;
  };
};
