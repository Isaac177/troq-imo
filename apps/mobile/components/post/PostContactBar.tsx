import { View } from 'react-native';
import { Button, Text } from '@mungini/ui-native';
import { usePostContactBar } from '@/hooks/post/usePostContactBar';
import { usePostReveal } from '@/hooks/post/usePostReveal';

type Props = {
  listingId: string;
  mask: string | null;
  title: string;
};

export default function PostContactBar({ listingId, mask, title }: Props) {
  const reveal = usePostReveal(listingId, mask, title);
  const bar = usePostContactBar();

  if (!reveal.available) return null;

  return (
    <View className="gap-2 border-t border-border bg-card px-4 pt-2" style={{ paddingBottom: bar.bottomInset + 8 }}>
      {reveal.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {reveal.error}
        </Text>
      ) : null}
      {reveal.revealed ? (
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button label={`${reveal.labels.call} ${reveal.display}`} onPress={reveal.call} fullWidth />
          </View>
          <View className="flex-1">
            <Button label={reveal.labels.chat} variant="outline" onPress={reveal.chat} fullWidth />
          </View>
        </View>
      ) : (
        <Button label={`${reveal.display}  ${reveal.labels.reveal}`} onPress={reveal.reveal} loading={reveal.busy} fullWidth />
      )}
    </View>
  );
}
