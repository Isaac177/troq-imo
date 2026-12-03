import { Screen, Text } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import { useMessagesScreen } from '@/hooks/messages/useMessagesScreen';

export default function MessagesScreen() {
  const view = useMessagesScreen();

  return (
    <Screen>
      <Text variant="title" className="px-4 pb-2 pt-1">
        {view.title}
      </Text>
      <HomeMessage icon="Mail" text={view.unavailable} />
    </Screen>
  );
}
