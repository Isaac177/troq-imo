export const WIDE_MIN_WIDTH = 600;

const WIDE_COLUMNS = 4;
const PHONE_COLUMNS = 2;

export const gridColumns = (width: number): number => (width >= WIDE_MIN_WIDTH ? WIDE_COLUMNS : PHONE_COLUMNS);
