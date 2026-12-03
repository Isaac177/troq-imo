import { ActivityIndicator, View } from 'react-native';
import { useNativeTheme } from '@mungini/ui-native';

export default function MessagesLoading({ compact = false }: { compact?: boolean }) {
  const colors = useNativeTheme();

  return (
    <View className={`items-center ${compact ? 'py-4' : 'py-12'}`}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
