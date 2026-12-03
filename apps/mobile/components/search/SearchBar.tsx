import { Pressable, TextInput, View } from 'react-native';
import { ArrowLeft, IconButton, Search, SlidersHorizontal, X } from '@mungini/ui-native';
import { useSearchField } from '@/hooks/home/useSearchField';
import type { SearchScreenView } from '@/hooks/search/useSearchScreen';

type Props = { view: SearchScreenView; onBack: () => void };

export default function SearchBar({ view, onBack }: Props) {
  const field = useSearchField();

  return (
    <View className="flex-row items-center gap-2 px-3 pb-2 pt-1">
      <IconButton icon={ArrowLeft} label={view.labels.back} onPress={onBack} />
      <View className="h-11 min-w-0 flex-1 flex-row items-center rounded-2xl border-2 border-primary bg-background pl-2.5">
        <Search size={15} color={field.iconColor} />
        <TextInput
          value={view.draft}
          onChangeText={view.setDraft}
          onSubmitEditing={view.submit}
          placeholder={view.labels.placeholder}
          placeholderTextColor={field.placeholderColor}
          accessibilityLabel={view.labels.placeholder}
          returnKeyType="search"
          autoFocus
          autoCorrect={false}
          autoCapitalize="none"
          numberOfLines={1}
          className="h-full min-w-0 flex-1 px-2 py-0 text-body leading-none font-jakarta-regular text-foreground"
        />
        {view.draft !== '' ? (
          <Pressable accessibilityRole="button" accessibilityLabel={view.labels.clear} onPress={view.clearDraft} className="px-2.5 duration-200 active:opacity-70">
            <X size={15} color={field.iconColor} />
          </Pressable>
        ) : null}
      </View>
      <IconButton icon={SlidersHorizontal} label={view.labels.filters} onPress={view.openFilters} active={view.activeCount > 0} />
    </View>
  );
}
