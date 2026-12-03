import { Pressable, TextInput, View } from 'react-native';
import { IconButton, ImagePlus, Send, Text, X, useNativeTheme } from '@mungini/ui-native';
import { Image } from 'expo-image';
import { useComposerInset } from '@/hooks/messages/useComposerInset';
import type { ChatScreenView } from '@/hooks/messages/useChatScreen';

export default function ChatComposer({ view }: { view: ChatScreenView }) {
  const colors = useNativeTheme();
  const inset = useComposerInset();
  const { attachment } = view;

  if (view.closed || view.blocked) {
    return (
      <View className="bg-background px-4 pt-3" style={{ paddingBottom: inset }}>
        <Text variant="body" color="muted" className="text-center">
          {view.closed ? view.labels.closed : view.labels.blocked}
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-2 bg-background px-3 pt-2" style={{ paddingBottom: inset }}>
      {view.failure || attachment.failed ? (
        <Text variant="label" color="destructive" accessibilityRole="alert" className="px-2">
          {attachment.failed ? view.labels.imageFailed : view.failure}
        </Text>
      ) : null}
      {attachment.image ? (
        <View className="self-start px-1">
          <Image source={{ uri: attachment.image.uri }} className="size-20 rounded-xl" contentFit="cover" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={view.labels.removeImage}
            onPress={attachment.clear}
            className="absolute -right-1 -top-1 size-6 items-center justify-center rounded-full bg-foreground active:opacity-70"
          >
            <X size={14} color={colors.background} />
          </Pressable>
        </View>
      ) : null}
      <View className="flex-row items-end gap-2">
        <IconButton icon={ImagePlus} label={view.labels.attach} onPress={() => void attachment.pick()} />
        <TextInput
          value={view.draft}
          onChangeText={view.setDraft}
          placeholder={view.labels.placeholder}
          accessibilityLabel={view.labels.placeholder}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          maxLength={view.maxLength}
          multiline
          className="max-h-28 min-h-10 flex-1 rounded-3xl bg-muted px-4 py-2.5 text-body text-foreground"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view.labels.send}
          disabled={!view.canSend}
          onPress={view.send}
          className={`size-10 items-center justify-center rounded-full duration-200 active:opacity-70 ${view.canSend ? 'bg-primary' : 'bg-muted'}`}
        >
          <Send size={18} color={view.canSend ? colors.primaryForeground : colors.mutedForeground} />
        </Pressable>
      </View>
    </View>
  );
}
