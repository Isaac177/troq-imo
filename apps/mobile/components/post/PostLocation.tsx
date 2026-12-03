import { View } from 'react-native';
import { Button, ExternalLink, MapPin, Text, useNativeTheme } from '@mungini/ui-native';
import { useOpenMap } from '@/hooks/post/useOpenMap';

type Props = {
  place: string;
  note: string;
  latitude: number | null;
  longitude: number | null;
  mapsLabel: string;
};

export default function PostLocation({ place, note, latitude, longitude, mapsLabel }: Props) {
  const colors = useNativeTheme();
  const map = useOpenMap(latitude, longitude);

  return (
    <View className="items-start gap-2">
      <View className="flex-row items-start gap-1.5">
        <MapPin size={14} color={colors.mutedForeground} />
        <Text variant="body">{place}</Text>
      </View>
      <Text variant="label" color="muted">
        {note}
      </Text>
      {map.mapped ? <Button label={mapsLabel} variant="outline" onPress={map.open} icon={ExternalLink} /> : null}
    </View>
  );
}
