export type PublicRate = { currency: string; cdfPerUnit: number; effectiveFrom: string };

export type FetchRates = () => Promise<PublicRate[]>;
