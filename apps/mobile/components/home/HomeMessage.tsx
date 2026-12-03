import { View } from 'react-native';
import { Button, iconByName, Text } from '@mungini/ui-native';
import { useHomeMessage } from '@/hooks/home/useHomeMessage';

type Props = {
  icon: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function HomeMessage({ icon, text, actionLabel, onAction }: Props) {
  const message = useHomeMessage();
  const Icon = iconByName(icon);

  return (
    <View className="items-center gap-3 px-6 py-12">
      <Icon size={28} color={message.iconColor} />
      <Text color="muted" className="text-center">
        {text}
      </Text>
      {actionLabel && onAction ? <Button label={actionLabel} variant="outline" onPress={onAction} /> : null}
    </View>
  );
}
