import { Column } from '@expo/ui';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export default function StateBlock({ children }: Props) {
  return (
    <Column spacing={8} alignment="center" style={{ paddingVertical: 32, paddingHorizontal: 16 }}>
      {children}
    </Column>
  );
}
