const ICON_WEIGHT = 8;

export const tileWeight = (label: string): number => label.length + ICON_WEIGHT;

export const splitTileRows = <T extends { weight: number }>(tiles: T[]): T[][] => {
  const total = tiles.reduce((sum, tile) => sum + tile.weight, 0);
  let running = 0;
  let split = 1;
  let bestGap = Number.POSITIVE_INFINITY;
  for (let index = 0; index < tiles.length - 1; index += 1) {
    running += tiles[index]!.weight;
    const gap = Math.abs(total - 2 * running);
    if (gap < bestGap) {
      bestGap = gap;
      split = index + 1;
    }
  }
  return [tiles.slice(0, split), tiles.slice(split)];
};
