import { useFormatNumber } from './useFormatNumber';

type NumProps = {
  value: string | number | null | undefined;
  fractionDigits?: number;
};

export const Num = ({ value, fractionDigits }: NumProps) => <>{useFormatNumber()(value, fractionDigits)}</>;
