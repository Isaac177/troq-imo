import { Pressable, View } from 'react-native';
import { Check } from '../icon/icons';
import { haptic } from '../haptics/haptic';
import { Text } from '../text/Text';
import { useNativeTheme } from '../theme/useNativeTheme';

type SheetOptionProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  indent?: boolean;
};

export const SheetOption = ({ label, selected, onPress, indent = false }: SheetOptionProps) => {
  const colors = useNativeTheme();
  const press = () => {
    void haptic.toggle();
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={press}
      className={`min-h-12 flex-row items-center justify-between rounded-lg px-3 duration-200 active:bg-muted ${selected ? 'bg-accent' : ''} ${indent ? 'pl-8' : ''}`}
    >
      <Text variant={selected ? 'bodySemibold' : 'body'} color={selected ? 'primary' : 'default'}>
        {label}
      </Text>
      {selected ? (
        <View>
          <Check size={16} color={colors.primary} />
        </View>
      ) : null}
    </Pressable>
  );
};
