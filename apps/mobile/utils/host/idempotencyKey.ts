const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');

export const idempotencyKey = () => `${Date.now().toString(16)}-${hex()}${hex()}-${hex()}${hex()}${hex()}`;
