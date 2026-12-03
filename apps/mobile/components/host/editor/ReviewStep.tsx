import { ActivityIndicator, View } from 'react-native';
import { Button, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostEditorView } from '@/hooks/host/usePostEditor';

export default function ReviewStep({ view }: { view: PostEditorView }) {
  const { review, post, t, labels } = view;
  const colors = useNativeTheme();

  return (
    <View className="gap-4 px-4">
      {post ? (
        <View className="gap-1">
          <Text variant="bodySemibold">{labels.title(post)}</Text>
          <Text variant="label" color="muted">
            {labels.status(post.status)}
          </Text>
        </View>
      ) : null}
      {review.checking ? <ActivityIndicator color={colors.primary} /> : null}
      {review.readiness ? (
        <Text variant="body" color={review.ready ? 'primary' : 'default'}>
          {review.ready ? review.labels.ready : review.labels.blocked}
        </Text>
      ) : null}
      {review.blocker ? (
        <Text variant="label" color="destructive">
          {review.blocker}
        </Text>
      ) : null}
      {review.missing.length > 0 ? (
        <View className="gap-1">
          <Text variant="label" color="muted">
            {review.labels.missing}
          </Text>
          {review.missing.map((item) => (
            <Text key={item} variant="body">
              {item}
            </Text>
          ))}
        </View>
      ) : null}
      {review.error ? (
        <Text variant="body" color="destructive" accessibilityRole="alert">
          {review.error}
        </Text>
      ) : null}
      <View className="gap-3">
        <Button label={review.labels.submit} loading={review.busy} disabled={!review.canSubmit} onPress={review.submit} fullWidth />
        <Button label={t('review.edit')} variant="outline" onPress={() => view.setStep('details')} fullWidth />
      </View>
    </View>
  );
}
