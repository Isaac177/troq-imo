export type RequestResult<T> = { data: T | null; error: string | null; blockers: unknown[] };
