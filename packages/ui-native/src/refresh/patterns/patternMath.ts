export const clamp01 = (value: number) => {
  'worklet';
  return Math.min(Math.max(value, 0), 1);
};

export const easeOut = (value: number) => {
  'worklet';
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
};

export const tau = Math.PI * 2;
