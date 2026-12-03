import { View } from 'react-native';
import FavoriteButton from '@/components/favorites/FavoriteButton';
import { ArrowLeft, IconButton, Share2 } from '@mungini/ui-native';

type Props = {
  backLabel: string;
  shareLabel: string;
  onBack: () => void;
  onShare: () => void;
  canShare: boolean;
  listingId: string | null;
};

export default function PostTopBar({ backLabel, shareLabel, onBack, onShare, canShare, listingId }: Props) {
  return (
    <View className="h-12 flex-row items-center justify-between px-3">
      <IconButton icon={ArrowLeft} label={backLabel} onPress={onBack} />
      <View className="flex-row items-center gap-2">
        {listingId ? <FavoriteButton listingId={listingId} className="bg-muted" /> : null}
        {canShare ? <IconButton icon={Share2} label={shareLabel} onPress={onShare} /> : null}
      </View>
    </View>
  );
}
