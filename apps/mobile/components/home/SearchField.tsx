import { Pressable, TextInput, View } from 'react-native';
import { Search } from '@mungini/ui-native';
import { useSearchField } from '@/hooks/home/useSearchField';

type Props = {
  value: string;
  placeholder: string;
  findLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export default function SearchField({ value, placeholder, findLabel, onChange, onSubmit }: Props) {
  const field = useSearchField();

  return (
    <View className="h-12 flex-1 flex-row overflow-hidden rounded-2xl border-2 border-primary bg-primary">
      <View className="min-w-0 flex-1 flex-row items-center rounded-2xl bg-background pl-2.5">
        <Search size={15} color={field.iconColor} />
        <TextInput
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={field.placeholderColor}
          accessibilityLabel={placeholder}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          numberOfLines={1}
          className="h-full min-w-0 flex-1 px-2 py-0 text-body leading-none font-jakarta-regular text-foreground"
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={findLabel}
        onPress={onSubmit}
        className="items-center justify-center px-3.5 duration-200 active:opacity-80"
      >
        <Search size={16} color={field.onPrimary} />
      </Pressable>
    </View>
  );
}
