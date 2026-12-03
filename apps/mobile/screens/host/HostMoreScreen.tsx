import { Pressable, ScrollView, View } from 'react-native';
import { Button, ChevronRight, LogOut, Text, useNativeTheme } from '@mungini/ui-native';
import LargeTitle from '@/components/navigation/LargeTitle';
import type { HostModuleView } from '@/hooks/host/module/useHostModule';
import { useHostMore } from '@/hooks/host/module/useHostMore';

type Props = { module: HostModuleView; onExit: () => void };

export default function HostMoreScreen({ module, onExit }: Props) {
  const view = useHostMore(module);
  const colors = useNativeTheme();

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-6">
      <LargeTitle title={view.title} />
      {view.sections.map((section) => (
        <View key={section.key} className="gap-2 px-4">
          <Text variant="label" color="muted">
            {section.label}
          </Text>
          <View className="rounded-2xl bg-card">
            {section.items.map((item, index) => (
              <Pressable key={item.key} accessibilityRole="button" onPress={item.onPress} className={`h-14 flex-row items-center gap-3 px-4 duration-200 active:opacity-70 ${index > 0 ? 'border-t border-border' : ''}`}>
                <item.icon size={20} color={colors.primary} />
                <Text variant="body" className="flex-1">
                  {item.label}
                </Text>
                <ChevronRight size={16} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <View className="px-4">
        <Button label={view.exit} icon={LogOut} variant="outline" onPress={onExit} fullWidth />
      </View>
    </ScrollView>
  );
}
