import { Pressable, View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import MessageStatus from '@/components/messages/MessageStatus';
import type { ChatBubbleModel } from '@/types/messages/messages';

type Props = {
  bubble: ChatBubbleModel;
  labels: { sent: string; read: string; openImage: string };
  onOpenImage: (id: string) => void;
};

export default function ChatBubble({ bubble, labels, onOpenImage }: Props) {
  if (bubble.system) {
    return (
      <View className="items-center px-6 py-2">
        <Text variant="label" color="muted" className="text-center">
          {bubble.body}
        </Text>
      </View>
    );
  }

  return (
    <View className={`px-3 py-0.5 ${bubble.mine ? 'items-end' : 'items-start'}`}>
      <View className={`max-w-[82%] gap-1 rounded-2xl px-3 py-2 ${bubble.mine ? 'bg-primary' : 'bg-card'}`}>
        {!bubble.mine && bubble.name ? (
          <Text variant="label" color="primary" numberOfLines={1}>
            {bubble.name}
          </Text>
        ) : null}
        {bubble.imageUrl ? (
          <Pressable accessibilityRole="imagebutton" accessibilityLabel={labels.openImage} onPress={() => onOpenImage(bubble.id)} className="duration-200 active:opacity-80">
            <RemoteImage uri={bubble.imageUrl} label={bubble.body || labels.openImage} fallback="" className="aspect-square w-56 rounded-lg" />
          </Pressable>
        ) : null}
        {bubble.body ? <Text color={bubble.mine ? 'onPrimary' : 'default'}>{bubble.body}</Text> : null}
        <MessageStatus time={bubble.time} status={bubble.status} sentLabel={labels.sent} readLabel={labels.read} mine={bubble.mine} />
      </View>
    </View>
  );
}
