import { View } from 'react-native';
import { Button, MessageCircle, Text } from '@mungini/ui-native';
import { usePostContactBar } from '@/hooks/post/usePostContactBar';
import { usePostMessage } from '@/hooks/post/usePostMessage';
import { usePostReveal } from '@/hooks/post/usePostReveal';

type Props = {
  listingId: string;
  mask: string | null;
  phoneHidden: boolean;
  phoneHiddenNote: string;
  title: string;
  onOpenChat: (id: string) => void;
};

export default function PostContactBar({ listingId, mask, phoneHidden, phoneHiddenNote, title, onOpenChat }: Props) {
  const reveal = usePostReveal(listingId, mask, title);
  const message = usePostMessage(listingId, onOpenChat);
  const bar = usePostContactBar();
  const error = reveal.error ?? message.error;
  const messageButton = <Button label={message.label} icon={MessageCircle} variant="outline" onPress={message.message} loading={message.busy} fullWidth={reveal.revealed} />;

  return (
    <View className="gap-2 border-t border-border bg-card px-4 pt-2" style={{ paddingBottom: bar.bottomInset + 8 }}>
      {error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
      {phoneHidden ? (
        <Text variant="label" color="muted">
          {phoneHiddenNote}
        </Text>
      ) : null}
      {reveal.revealed ? (
        <>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button label={`${reveal.labels.call} ${reveal.display}`} onPress={reveal.call} fullWidth />
            </View>
            <View className="flex-1">
              <Button label={reveal.labels.chat} variant="outline" onPress={reveal.chat} fullWidth />
            </View>
          </View>
          {messageButton}
        </>
      ) : (
        <View className="flex-row gap-2">
          {reveal.available ? (
            <View className="flex-1">
              <Button label={`${reveal.display}  ${reveal.labels.reveal}`} onPress={reveal.reveal} loading={reveal.busy} fullWidth />
            </View>
          ) : null}
          <View className={reveal.available ? '' : 'flex-1'}>{messageButton}</View>
        </View>
      )}
    </View>
  );
}
