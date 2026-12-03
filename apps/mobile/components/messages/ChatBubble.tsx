import { View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import type { ChatBubbleModel } from '@/types/messages/messages';

export default function ChatBubble({ bubble }: { bubble: ChatBubbleModel }) {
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
        {bubble.imageUrl ? <RemoteImage uri={bubble.imageUrl} label={bubble.body} fallback="" className="aspect-square w-56 rounded-lg" /> : null}
        {bubble.body ? <Text color={bubble.mine ? 'onPrimary' : 'default'}>{bubble.body}</Text> : null}
        <Text variant="label" color={bubble.mine ? 'onPrimary' : 'muted'} className={bubble.mine ? 'text-right opacity-80' : 'text-right'}>
          {bubble.time}
        </Text>
      </View>
    </View>
  );
}
