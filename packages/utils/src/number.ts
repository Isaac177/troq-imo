export const GROUP_SEPARATOR = ' ';

type NumberOptions = {
  style?: 'decimal' | 'percent';
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

const french = (language: string) => !language.startsWith('en');

export const decimalSeparator = (language: string): string => (french(language) ? ',' : '.');

const grouped = (value: number, minimum: number, maximum: number, language: string): string => {
  const text = new Intl.NumberFormat('en-US', { useGrouping: true, minimumFractionDigits: minimum, maximumFractionDigits: maximum }).format(value);
  const [integer = '', fraction] = text.split('.');
  const spaced = integer.replace(/,/g, GROUP_SEPARATOR);
  return fraction === undefined ? spaced : `${spaced}${decimalSeparator(language)}${fraction}`;
};

export const createNumberFormat = (language: string, options: NumberOptions = {}) => {
  const percent = options.style === 'percent';
  const minimum = options.minimumFractionDigits ?? 0;
  const maximum = Math.max(minimum, options.maximumFractionDigits ?? (percent ? 0 : 3));
  return {
    format: (value: number): string => {
      if (!Number.isFinite(value)) return '';
      const text = grouped(percent ? value * 100 : value, minimum, maximum, language);
      if (!percent) return text;
      return french(language) ? `${text}${GROUP_SEPARATOR}%` : `${text}%`;
    },
  };
};

export const formatNumber = (value: string | number | null | undefined, language: string, fractionDigits?: number): string => {
  if (value === null || value === undefined || value === '') return '';
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return '';
  if (fractionDigits === undefined) return createNumberFormat(language, { maximumFractionDigits: 3 }).format(parsed);
  return createNumberFormat(language, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(parsed);
};
