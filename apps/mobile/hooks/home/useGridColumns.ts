import { useWindowDimensions } from 'react-native';
import { gridColumns } from '@/utils/home/gridColumns';

export const useGridColumns = () => gridColumns(useWindowDimensions().width);
