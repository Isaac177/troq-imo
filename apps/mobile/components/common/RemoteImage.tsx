import { RNHostView } from '@expo/ui';
import { Image } from 'react-native';

type Props = {
  uri: string;
  label: string;
};

export default function RemoteImage({ uri, label }: Props) {
  return (
    <RNHostView matchContents>
      <Image source={{ uri }} accessibilityLabel={label} style={{ width: 64, height: 64, borderRadius: 8 }} />
    </RNHostView>
  );
}
