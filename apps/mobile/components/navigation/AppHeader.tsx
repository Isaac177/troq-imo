import { StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/common/AppButton';
import { useAppHeader } from '@/hooks/navigation/useAppHeader';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

export default function AppHeader() {
  const view = useAppHeader();
  const colors = useThemeColors();

  return (
    <View style={[styles.bar, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
      <View style={styles.identity}>
        <Text style={[styles.appName, { color: colors.foreground }]}>{view.appName}</Text>
        <Text style={[styles.user, { color: colors.mutedForeground }]} numberOfLines={1}>
          {view.signedInAs} {view.displayName}
        </Text>
      </View>
      <AppButton label={view.signOutLabel} variant="outline" onPress={view.signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  identity: {
    flex: 1,
    gap: 1,
  },
  appName: {
    fontSize: 15,
    fontWeight: '600',
  },
  user: {
    fontSize: 11,
  },
});
