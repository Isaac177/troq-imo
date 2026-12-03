import { View } from 'react-native';
import { Check, CheckCheck, Text } from '@mungini/ui-native';
import { useMessageStatus } from '@/hooks/messages/useMessageStatus';

type Props = {
  time: string;
  status: 'sent' | 'read' | null;
  sentLabel: string;
  readLabel: string;
  mine: boolean;
};

export default function MessageStatus({ time, status, sentLabel, readLabel, mine }: Props) {
  const view = useMessageStatus(status, mine);
  const Icon = status === 'read' ? CheckCheck : Check;

  return (
    <View className="flex-row items-center justify-end gap-1">
      <Text variant="label" color={mine ? 'onPrimary' : 'muted'} className={mine ? 'opacity-80' : ''}>
        {time}
      </Text>
      {status ? (
        <View accessible accessibilityLabel={status === 'read' ? readLabel : sentLabel}>
          <Icon size={14} color={view.iconColor} strokeWidth={status === 'read' ? 2.5 : 2} />
        </View>
      ) : null}
    </View>
  );
}
