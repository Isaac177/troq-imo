const ICON_ZONE = 46;
const SIDE_PADDING = 12;
const CHAR_WIDTH = 6.4;
const MIN_WIDTH = 104;
const MAX_WIDTH = 172;
const ONE_LINE_MAX = 14;

const charsPerLine = (label: string): number => (label.length <= ONE_LINE_MAX ? label.length : Math.ceil(label.length / 2) + 1);

export const tileWidth = (label: string): number => {
  const width = Math.round(SIDE_PADDING + charsPerLine(label) * CHAR_WIDTH + ICON_ZONE);
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width));
};

export const columnWidth = (labels: string[]): number => Math.max(...labels.map(tileWidth));
