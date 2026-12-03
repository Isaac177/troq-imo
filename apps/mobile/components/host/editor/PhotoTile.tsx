import { View } from 'react-native';
import { ArrowLeft, ArrowRight, IconButton, RemoteImage, Star, Text, Trash2 } from '@mungini/ui-native';

type Props = {
  uri: string | null;
  alt: string;
  cover: boolean;
  coverLabel: string;
  makeCoverLabel: string;
  earlierLabel: string;
  laterLabel: string;
  removeLabel: string;
  first: boolean;
  last: boolean;
  onCover: () => void;
  onEarlier: () => void;
  onLater: () => void;
  onRemove: () => void;
};

export default function PhotoTile({ uri, alt, cover, coverLabel, makeCoverLabel, earlierLabel, laterLabel, removeLabel, first, last, onCover, onEarlier, onLater, onRemove }: Props) {
  return (
    <View className="w-[48%] gap-1">
      <View className="aspect-[4/3] overflow-hidden rounded-lg bg-muted">{uri ? <RemoteImage uri={uri} label={alt} fallback="" className="h-full w-full" /> : null}</View>
      <View className="flex-row items-center justify-between">
        {cover ? (
          <Text variant="label" color="primary">
            {coverLabel}
          </Text>
        ) : (
          <IconButton icon={Star} label={makeCoverLabel} onPress={onCover} />
        )}
        <View className="flex-row">
          {first ? null : <IconButton icon={ArrowLeft} label={earlierLabel} onPress={onEarlier} />}
          {last ? null : <IconButton icon={ArrowRight} label={laterLabel} onPress={onLater} />}
          <IconButton icon={Trash2} label={removeLabel} onPress={onRemove} />
        </View>
      </View>
    </View>
  );
}
