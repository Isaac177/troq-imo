const WAVES = 16;

export const waveLines = (): string[] =>
  Array.from({ length: WAVES }, (_, index) => {
    const y = 40 + index * 52;
    const lift = 70 + (index % 4) * 22;
    return `M-120 ${y} C 260 ${y - lift}, 520 ${y + lift}, 840 ${y} S 1320 ${y - lift}, 1720 ${y + 18}`;
  });

export const ringRadii = [120, 190, 260, 330];
