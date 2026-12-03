import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Camera, ImagePlus, Send, Text, X, useNativeTheme } from '@mungini/ui-native';
import GradientRing from '@/components/host/assistant/GradientRing';
import type { AssistantComposerView } from '@/hooks/host/assistant/useAssistantComposer';

type Props = { view: AssistantComposerView };

export default function AssistantComposer({ view }: Props) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <GradientRing active>
      <View className="gap-3 p-3">
      <TextInput
        accessibilityLabel={labels.composer}
        multiline
        value={view.request}
        onChangeText={view.setRequest}
        placeholder={labels.placeholder}
        placeholderTextColor={colors.mutedForeground}
        selectionColor={colors.primary}
        textAlignVertical="top"
        editable={!view.busy}
        className="min-h-24 text-body text-foreground"
      />
      {view.photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          {view.photos.map((photo, index) => (
            <View key={photo.uri} className="size-16 overflow-hidden rounded-lg bg-muted">
              <Image source={{ uri: photo.uri }} className="size-16" resizeMode="cover" />
              <Pressable accessibilityRole="button" accessibilityLabel={labels.remove} hitSlop={6} onPress={() => view.removePhoto(index)} className="absolute right-1 top-1 size-5 items-center justify-center rounded-full bg-black/60 duration-200 active:opacity-70">
                <X size={12} color="#ffffff" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : null}
      <View className="flex-row items-center gap-2">
        <Pressable accessibilityRole="button" accessibilityLabel={labels.attach} disabled={!view.canAttach} onPress={view.pickFromLibrary} className={`size-9 items-center justify-center rounded-full bg-muted duration-200 active:opacity-70 ${view.canAttach ? '' : 'opacity-40'}`}>
          <ImagePlus size={18} color={colors.foreground} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={labels.attach} disabled={!view.canAttach} onPress={view.takePhoto} className={`size-9 items-center justify-center rounded-full bg-muted duration-200 active:opacity-70 ${view.canAttach ? '' : 'opacity-40'}`}>
          <Camera size={18} color={colors.foreground} />
        </Pressable>
        <View className="flex-1" />
        <Pressable accessibilityRole="button" accessibilityLabel={labels.send} disabled={!view.canSend} onPress={view.send} className={`size-9 items-center justify-center rounded-full bg-primary duration-200 active:opacity-70 ${view.canSend ? '' : 'opacity-40'}`}>
          <Send size={18} color={colors.primaryForeground} />
        </Pressable>
      </View>
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: view.allowSubmit }} onPress={view.toggleSubmit} className="flex-row items-center gap-2 duration-200 active:opacity-70">
        <View className={`size-5 items-center justify-center rounded-md border duration-200 ${view.allowSubmit ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
          {view.allowSubmit ? <View className="size-2 rounded-sm bg-primary-foreground" /> : null}
        </View>
        <Text variant="label" color="muted" className="flex-1">
          {labels.allowSubmit}
        </Text>
      </Pressable>
      {view.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {view.error}
        </Text>
      ) : null}
      {view.configured ? null : (
        <Text variant="label" color="muted">
          {labels.notConfigured}
        </Text>
      )}
      </View>
    </GradientRing>
  );
}
