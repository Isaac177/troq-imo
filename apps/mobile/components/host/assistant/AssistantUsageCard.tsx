import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import StatRing from '@/components/host/module/StatRing';
import type { AssistantUsageView } from '@/hooks/host/assistant/useAssistantUsage';

type Props = { view: AssistantUsageView };

export default function AssistantUsageCard({ view }: Props) {
  if (!view.ready) return null;

  return (
    <View className="mx-4 flex-row items-center gap-3 rounded-2xl bg-card p-3">
      <StatRing ratio={view.ratio} size={44} stroke={5} showLabel={false} />
      <View className="flex-1">
        <Text variant="bodySemibold">{view.labels.title}</Text>
        <Text variant="label" color="muted">
          {view.credits} {view.labels.unit} {view.labels.left} · {view.state}
        </Text>
      </View>
    </View>
  );
}
