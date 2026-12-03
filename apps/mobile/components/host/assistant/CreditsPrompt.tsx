import { View } from 'react-native';
import { Button, Sheet, Text } from '@mungini/ui-native';

type Props = { visible: boolean; title: string; body: string; buy: string; close: string; onBuy: () => void; onClose: () => void };

export default function CreditsPrompt({ visible, title, body, buy, close, onBuy, onClose }: Props) {
  return (
    <Sheet visible={visible} title={title} closeLabel={close} onClose={onClose}>
      <View className="gap-3 px-4 pb-4">
        <Text variant="body" color="muted">
          {body}
        </Text>
        <Button label={buy} onPress={onBuy} fullWidth />
        <Button label={close} variant="outline" onPress={onClose} fullWidth />
      </View>
    </Sheet>
  );
}
