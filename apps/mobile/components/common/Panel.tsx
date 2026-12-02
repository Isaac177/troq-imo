import { Column } from '@expo/ui';
import type { ReactNode } from 'react';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

type Props = {
  children: ReactNode;
};

export default function Panel({ children }: Props) {
  const colors = useThemeColors();

  return (
    <Column
      spacing={0}
      style={{ width: '100%', borderWidth: 1, borderRadius: 14, borderColor: colors.border, backgroundColor: colors.card }}
    >
      {children}
    </Column>
  );
}
