import { Column, Row, ScrollView, Spacer, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import AppPagination from '@/components/common/AppPagination';
import ChipRow from '@/components/common/ChipRow';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Panel from '@/components/common/Panel';
import StateBlock from '@/components/common/StateBlock';
import AppScreen from '@/components/layout/AppScreen';
import AppHeader from '@/components/navigation/AppHeader';
import NotificationRow from '@/components/notifications/NotificationRow';
import { useNotificationsScreen } from '@/hooks/notifications/useNotificationsScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export default function NotificationsScreen() {
  const view = useNotificationsScreen();
  const colors = useThemeColors();

  return (
    <AppScreen>
      <AppHeader />
      <ScrollView>
        <Column spacing={12} style={{ padding: 16, paddingBottom: 32 }}>
          <Row spacing={8} alignment="center">
            <Column spacing={2}>
              <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.labels.title}</Text>
              {view.unreadSummary ? (
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.unreadSummary}</Text>
              ) : null}
            </Column>
            <Spacer flexible />
            <AppButton
              label={view.labels.markAllRead}
              variant="outline"
              disabled={view.unread === null || view.unread === 0 || view.busy}
              busy={view.busy}
              onPress={view.markAllRead}
            />
          </Row>
          {view.audienceOptions.length > 0 ? <ChipRow options={view.audienceOptions} value={view.audience} onChange={view.changeAudience} /> : null}
          <ChipRow options={view.filterOptions} value={view.filter} onChange={view.changeFilter} />
          {view.actionError ? (
            <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.actionError}</Text>
          ) : null}
          {view.error ? (
            <StateBlock>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.foreground, fontSize: 12, textAlign: 'center' }}>{view.labels.error}</Text>
              <AppButton label={view.labels.retry} onPress={view.retry} />
            </StateBlock>
          ) : view.loading ? (
            <StateBlock>
              <LoadingSpinner color={colors.primary} />
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
                {view.labels.loading}
              </Text>
            </StateBlock>
          ) : view.empty ? (
            <StateBlock>
              <Text textStyle={{ color: colors.foreground, fontSize: 12, fontFamily: plusJakartaSans['600'], textAlign: 'center' }}>
                {view.emptyTitle}
              </Text>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11, textAlign: 'center' }}>{view.emptyHint}</Text>
            </StateBlock>
          ) : view.hasData ? (
            <Panel>
              {view.rows.map((row) => (
                <NotificationRow key={row.id} row={row} />
              ))}
            </Panel>
          ) : null}
          {view.showPagination ? <AppPagination pagination={view.pagination} /> : null}
        </Column>
      </ScrollView>
    </AppScreen>
  );
}
