type Json = Record<string, unknown>;

export type ApiClient = {
  login: (identifier: string, password: string) => Promise<void>;
  get: <T>(path: string) => Promise<T>;
  post: <T>(path: string, body?: unknown) => Promise<T>;
};

export const createClient = (baseUrl: string, city: string): ApiClient => {
  let token = '';
  const call = async <T>(method: string, path: string, body?: unknown, auth = true): Promise<T> => {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'x-city': city, ...(auth && token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    const parsed = text ? (JSON.parse(text) as Json) : {};
    if (!response.ok) throw new Error(`${method} ${path} failed with ${response.status}: ${JSON.stringify(parsed.error ?? parsed).slice(0, 300)}`);
    return (parsed.data ?? parsed) as T;
  };
  return {
    login: async (identifier, password) => {
      const result = await call<{ accessToken: string }>('POST', '/api/public/auth/login', { identifier, password }, false);
      token = result.accessToken;
    },
    get: (path) => call('GET', path),
    post: (path, body) => call('POST', path, body ?? {}),
  };
};
