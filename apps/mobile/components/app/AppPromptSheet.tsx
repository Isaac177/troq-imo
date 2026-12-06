import { View } from 'react-native';
import { Button, Sheet, Text } from '@mungini/ui-native';
import { useAppPrompts } from '@/hooks/app/useAppPrompts';

export default function AppPromptSheet() {
  const prompt = useAppPrompts();
  if (!prompt.copy) return null;

  return (
    <Sheet
      visible={prompt.visible}
      title={prompt.copy.title}
      closeLabel={prompt.closeLabel}
      onClose={prompt.dismissable ? prompt.later : () => undefined}
      footer={
        <View className="gap-2 pb-2">
          <Button label={prompt.copy.action} onPress={prompt.confirm} fullWidth />
          {prompt.dismissable ? <Button label={prompt.laterLabel} variant="outline" onPress={prompt.later} fullWidth /> : null}
        </View>
      }
    >
      <View className="gap-3 px-2 pb-2">
        <Text variant="body">{prompt.copy.text}</Text>
        {prompt.notes ? (
          <Text variant="body" color="muted">
            {prompt.notes}
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}
