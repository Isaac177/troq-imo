export type LogoStrokeShape =
  | { kind: 'path'; d: string; delay: number; duration: number; width: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; delay: number; duration: number; width: number };

export type LogoDotShape = { cx: number; cy: number; delay: number };

export const logoStrokes: LogoStrokeShape[] = [
  { kind: 'path', d: 'M8 53 L51 14 L94 53', delay: 0.1, duration: 0.9, width: 8 },
  { kind: 'path', d: 'M22 98 V58 L51 85 L80 58 V98', delay: 0.5, duration: 1, width: 10 },
  { kind: 'path', d: 'M118 54 V82 A16 16 0 0 0 150 82', delay: 1.2, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M150 54 V98', delay: 1.4, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M170 54 V98', delay: 1.6, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M170 70 A16 16 0 0 1 202 70 V98', delay: 1.75, duration: 0.7, width: 10 },
  { kind: 'ellipse', cx: 238, cy: 76, rx: 17, ry: 22, delay: 1.95, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M255 54 V102 Q255 120 236 120 Q226 120 220 114', delay: 2.15, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M278 54 V98', delay: 2.3, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M298 54 V98', delay: 2.4, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M298 70 A16 16 0 0 1 330 70 V98', delay: 2.5, duration: 0.7, width: 10 },
  { kind: 'path', d: 'M358 54 V98', delay: 2.6, duration: 0.7, width: 10 },
];

export const logoDots: LogoDotShape[] = [
  { cx: 278, cy: 31, delay: 2.6 },
  { cx: 358, cy: 31, delay: 2.9 },
];
