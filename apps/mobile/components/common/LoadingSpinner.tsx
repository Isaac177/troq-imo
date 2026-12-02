import { RNHostView } from '@expo/ui';
import { ActivityIndicator } from 'react-native';

type Props = {
  color: string;
};

export default function LoadingSpinner({ color }: Props) {
  return (
    <RNHostView matchContents>
      <ActivityIndicator color={color} />
    </RNHostView>
  );
}
