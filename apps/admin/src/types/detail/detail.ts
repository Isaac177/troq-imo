export type ColumnKind = 'text' | 'datetime' | 'date' | 'money' | 'charge' | 'usd' | 'number' | 'status' | 'record' | 'person' | 'bool' | 'json' | 'percent' | 'bps' | 'code';

export type PersonRef = { name: string; id: string; type: 'user' | 'owner' };

export type ColumnDef = { key: string; kind: ColumnKind; hideBelow?: 'sm' | 'md' | 'lg'; person?: PersonRef };

export type SectionDef = { key: string; columns: ColumnDef[] };

export type TabGroup = { key: string; sections: string[] };

export type DetailRow = Record<string, unknown>;

export type SectionPage = { items: DetailRow[]; total: number };

export type DetailOverview<R> = { record: R; counts: Record<string, number> };

export type DetailResult<T> = { data: T | null; error: string | null };
