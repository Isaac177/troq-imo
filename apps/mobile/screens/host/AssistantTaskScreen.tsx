import { ActivityIndicator, View } from 'react-native';
import { Button, KeyboardScroll, RotateCcw, Sheet, Text, Trash2, X, useNativeTheme } from '@mungini/ui-native';
import QuestionPanel from '@/components/host/assistant/QuestionPanel';
import TaskSteps from '@/components/host/assistant/TaskSteps';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useAssistantTask } from '@/hooks/host/assistant/useAssistantTask';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import { useTranslation } from '@mungini/i18n';

type Props = { taskId: string; onClose: () => void };

export default function AssistantTaskScreen({ taskId, onClose }: Props) {
  const view = useAssistantTask(taskId, onClose);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { t } = useTranslation('mobileHost');

  return (
    <SectionFrame title={view.labels.title} backLabel={t('module.back')} scrollY={scroll.scrollY} onClose={onClose}>
      {view.loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <KeyboardScroll bottomOffset={24} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-6 pt-2">
          <View className="mx-4 gap-1 rounded-2xl bg-card p-3">
            <Text variant="bodySemibold">{view.request}</Text>
            <Text variant="label" color={view.failed ? 'destructive' : 'muted'}>
              {view.statusLabel} · {view.updated}
            </Text>
          </View>
          <TaskSteps view={view} />
          <QuestionPanel form={view.questionForm} />
          {view.summary ? (
            <View className="mx-4 gap-1 rounded-2xl bg-card p-3">
              <Text variant="bodySemibold">{view.labels.summary}</Text>
              <Text variant="body">{view.summary}</Text>
            </View>
          ) : null}
          {view.failure || view.error ? (
            <Text variant="label" color="destructive" accessibilityRole="alert" className="px-4">
              {view.failure || view.error}
            </Text>
          ) : null}
          <View className="flex-row gap-2 px-4">
            {view.canRetry ? (
              <View className="flex-1">
                <Button label={view.labels.retry} icon={RotateCcw} loading={view.busy} onPress={view.retry} fullWidth />
              </View>
            ) : null}
            {view.canCancel ? (
              <View className="flex-1">
                <Button label={view.labels.cancel} icon={X} variant="outline" loading={view.busy} onPress={view.cancel} fullWidth />
              </View>
            ) : null}
            <View className="flex-1">
              <Button label={view.labels.forget} icon={Trash2} variant="outline" onPress={view.askForget} fullWidth />
            </View>
          </View>
        </KeyboardScroll>
      )}
      <Sheet visible={view.forgetOpen} title={view.labels.forgetTitle} closeLabel={view.labels.cancel} onClose={view.cancelForget}>
        <View className="gap-3 px-4 pb-4">
          <Text variant="body" color="muted">
            {view.labels.forgetBody}
          </Text>
          <Button label={view.labels.forgetConfirm} variant="destructive" loading={view.busy} onPress={view.forget} fullWidth />
        </View>
      </Sheet>
    </SectionFrame>
  );
}
