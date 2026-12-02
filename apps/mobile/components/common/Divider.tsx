import { Column } from '@expo/ui';

type Props = {
  color: string;
};

export default function Divider({ color }: Props) {
  return <Column style={{ width: '100%', height: 1, backgroundColor: color }} />;
}
