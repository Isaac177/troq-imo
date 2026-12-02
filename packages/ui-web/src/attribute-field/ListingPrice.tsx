import type { ListingPrice as ListingPriceValue } from '@mungini/types';
import { textTones } from '@mungini/theme/tones';
import { cn } from '../lib/cn';
import { useListingPriceText } from './useListingPriceText';

type ListingPriceProps = {
  price: ListingPriceValue;
  showPeriod?: boolean;
  className?: string;
};

export const ListingPrice = ({ price, showPeriod = true, className }: ListingPriceProps) => (
  <span className={cn(textTones.count, 'font-semibold tabular-nums', className)}>{useListingPriceText(price, showPeriod)}</span>
);
