import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import AppHeader from '@/components/navigation/AppHeader';
import NotificationRow from '@/components/notifications/NotificationRow';
import NotificationsPagination from '@/components/notifications/NotificationsPagination';
import { useNotificationsScreen } from '@/hooks/notifications/useNotificationsScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { styles } from './NotificationsScreen.styles';

export default function NotificationsScreen() {
  const view = useNotificationsScreen();
  const colors = useThemeColors();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <Text style={[styles.title, { color: colors.foreground }]}>{view.labels.title}</Text>
            {view.unreadSummary ? (
              <Text style={[styles.summary, { color: colors.mutedForeground }]}>{view.unreadSummary}</Text>
            ) : null}
          </View>
          <AppButton
            label={view.labels.markAllRead}
            variant="outline"
            disabled={view.unread === null || view.unread === 0 || view.busy}
            busy={view.busy}
            onPress={view.markAllRead}
          />
        </View>
        <ChipRow
          options={view.filterOptions}
          value={view.filter}
          onChange={view.changeFilter}
          accessibilityLabel={view.labels.filter}
        />
        {view.actionError ? (
          <Text style={[styles.error, { color: colors.destructive }]}>{view.actionError}</Text>
        ) : null}
        {view.error ? (
          <View style={styles.state}>
            <Text style={[styles.message, { color: colors.foreground }]}>{view.labels.error}</Text>
            <AppButton label={view.labels.retry} onPress={view.retry} />
          </View>
        ) : view.loading ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.loading}</Text>
          </View>
        ) : view.empty ? (
          <View style={styles.state}>
            <Text style={[styles.stateTitle, { color: colors.foreground }]}>{view.emptyTitle}</Text>
            <Text style={[styles.hint, { color: colors.mutedForeground }]}>{view.emptyHint}</Text>
          </View>
        ) : view.hasData ? (
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {view.rows.map((row) => (
              <NotificationRow key={row.id} row={row} />
            ))}
          </View>
        ) : null}
        {view.showPagination ? <NotificationsPagination pagination={view.pagination} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
