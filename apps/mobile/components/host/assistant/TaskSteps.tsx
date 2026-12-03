import { ActivityIndicator, View } from 'react-native';
import { CircleAlert, CircleCheck, Text, useNativeTheme } from '@mungini/ui-native';
import type { AssistantTaskView } from '@/hooks/host/assistant/useAssistantTask';

type Props = { view: AssistantTaskView };

export default function TaskSteps({ view }: Props) {
  const colors = useNativeTheme();
  if (view.steps.length === 0 && !view.running) return null;

  return (
    <View className="mx-4 gap-2 rounded-2xl bg-card p-3">
      <Text variant="bodySemibold">{view.labels.steps}</Text>
      {view.steps.map((step) => (
        <View key={step.id} className="flex-row items-center gap-2">
          {step.failed ? <CircleAlert size={16} color={colors.destructive} /> : <CircleCheck size={16} color={colors.success} />}
          <Text variant="body" className="flex-1">
            {step.label}
          </Text>
        </View>
      ))}
      {view.running ? (
        <View className="flex-row items-center gap-2">
          <ActivityIndicator size="small" color={colors.primary} />
          <Text variant="body" color="muted">
            {view.labels.working}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
