import { View } from 'react-native';
import { ArrowLeft, IconButton, Share2 } from '@mungini/ui-native';

type Props = {
  backLabel: string;
  shareLabel: string;
  onBack: () => void;
  onShare: () => void;
  canShare: boolean;
};

export default function PostTopBar({ backLabel, shareLabel, onBack, onShare, canShare }: Props) {
  return (
    <View className="h-12 flex-row items-center justify-between px-3">
      <IconButton icon={ArrowLeft} label={backLabel} onPress={onBack} />
      {canShare ? <IconButton icon={Share2} label={shareLabel} onPress={onShare} /> : null}
    </View>
  );
}
