import type { StyleProp, TextStyle } from 'react-native';
import { Text } from 'react-native';
import type { ListingPrice as ListingPriceValue } from '@mungini/types';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useListingPriceText } from './useListingPriceText';

type ListingPriceProps = {
  price: ListingPriceValue;
  showPeriod?: boolean;
  style?: StyleProp<TextStyle>;
};

export const ListingPrice = ({ price, showPeriod = true, style }: ListingPriceProps) => {
  const colors = useNativeTheme();
  const text = useListingPriceText(price, showPeriod);
  return <Text style={[{ fontSize: 12, fontWeight: '600', color: colors.primary }, style]}>{text}</Text>;
};
