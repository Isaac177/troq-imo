import { View } from 'react-native';
import { Button, Sheet, SheetOption, Text } from '@mungini/ui-native';
import type { PostActionsView } from '@/hooks/host/usePostActions';
import type { HostPostAction } from '@/types/host/posts';

type Props = { view: PostActionsView; closeLabel: string; editLabel: string; canEdit: boolean; onEdit: () => void };

export default function PostActionSheet({ view, closeLabel, editLabel, canEdit, onEdit }: Props) {
  const actions = view.target ? view.actionsFor(view.target) : [];
  const confirming = view.pendingAction !== null;

  return (
    <Sheet visible={view.visible} title={confirming ? view.confirmTitle : (view.target?.title ?? '')} closeLabel={closeLabel} onClose={view.dismiss}>
      {confirming ? (
        <View className="gap-3 px-4 pb-4">
          <Text variant="body" color="muted">
            {view.confirmText}
          </Text>
          {view.error ? (
            <Text variant="label" color="destructive" accessibilityRole="alert">
              {view.error}
            </Text>
          ) : null}
          <Button label={view.actionLabel(view.pendingAction as HostPostAction)} variant="destructive" loading={view.busy} onPress={view.confirm} fullWidth />
          <Button label={view.cancelLabel} variant="outline" onPress={view.dismiss} fullWidth />
        </View>
      ) : (
        <View>
          {canEdit ? <SheetOption label={editLabel} selected={false} onPress={onEdit} /> : null}
          {actions.map((action) => (
            <SheetOption key={action} label={view.actionLabel(action)} selected={false} onPress={() => view.target && view.request(view.target, action)} />
          ))}
          {view.error ? (
            <Text variant="label" color="destructive" accessibilityRole="alert" className="px-4 py-2">
              {view.error}
            </Text>
          ) : null}
        </View>
      )}
    </Sheet>
  );
}
