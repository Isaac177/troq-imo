const hex = (bytes: number) => {
  const values = new Uint8Array(bytes);
  const source = globalThis.crypto;
  if (source && typeof source.getRandomValues === 'function') {
    source.getRandomValues(values);
  } else {
    for (let index = 0; index < bytes; index += 1) values[index] = Math.floor(Math.random() * 256);
  }
  return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('');
};

export const newActivitySessionId = () => `ses-${hex(16)}`;
