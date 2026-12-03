import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import type { PostDetailsView } from '@/hooks/host/post/usePostDetails';

function Lines({ items }: { items: { key: string; label: string; text: string }[] }) {
  return (
    <>
      {items.map((item) => (
        <View key={item.key} className="gap-0.5">
          <Text variant="label" color="muted">
            {item.label}
          </Text>
          <Text variant="body">{item.text}</Text>
        </View>
      ))}
    </>
  );
}

export default function PostContentBlock({ view }: { view: PostDetailsView }) {
  const { labels } = view;

  return (
    <View className="mx-4 gap-3 rounded-2xl bg-card p-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text variant="label" color="muted">
          {view.kind}
        </Text>
        <Text variant="bodySemibold" color="primary">
          {view.price}
        </Text>
      </View>
      <Lines items={view.titles} />
      <Text variant="bodySemibold">{labels.details}</Text>
      <Lines items={view.descriptions} />
      {view.facts.length > 0 || view.category ? (
        <View>
          {view.category ? (
            <View className="flex-row justify-between gap-3 border-b border-border py-2">
              <Text variant="label" color="muted">
                {labels.category}
              </Text>
              <Text variant="body" className="flex-1 text-right">
                {view.category}
              </Text>
            </View>
          ) : null}
          {view.facts.map((fact) => (
            <View key={fact.key} className="flex-row justify-between gap-3 border-b border-border py-2">
              <Text variant="label" color="muted">
                {fact.label}
              </Text>
              <Text variant="body" className="flex-1 text-right">
                {fact.value}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {view.lists.map((list) => (
        <View key={list.key} className="gap-2">
          <Text variant="bodySemibold">{list.label}</Text>
          <View className="flex-row flex-wrap gap-2">
            {list.items.map((item) => (
              <View key={item.code} className="rounded-full bg-muted px-3 py-1">
                <Text variant="label">{item.label}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      {view.place.length > 0 ? (
        <View className="gap-1">
          <Text variant="bodySemibold">{labels.location}</Text>
          {view.place.map((line) => (
            <View key={line.key} className="flex-row justify-between gap-3">
              <Text variant="label" color="muted">
                {line.label}
              </Text>
              <Text variant="body">{line.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
