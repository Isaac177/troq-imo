const sent = new Set<string>();
const LIMIT = 200;

export const rememberOwnMessage = (id: string) => {
  sent.add(id);
  if (sent.size <= LIMIT) return;
  const oldest = sent.values().next().value;
  if (oldest !== undefined) sent.delete(oldest);
};

export const isOwnMessage = (id: string) => sent.has(id);
