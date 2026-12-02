import { Column, Row, ScrollView, Spacer, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import AppPagination from '@/components/common/AppPagination';
import ChipRow from '@/components/common/ChipRow';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Panel from '@/components/common/Panel';
import StateBlock from '@/components/common/StateBlock';
import AppScreen from '@/components/layout/AppScreen';
import AppHeader from '@/components/navigation/AppHeader';
import TripRow from '@/components/trips/TripRow';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { useTripsScreen } from '@/hooks/trips/useTripsScreen';
import { plusJakartaSans } from '@/theme/typography';

export default function TripsScreen() {
  const view = useTripsScreen();
  const colors = useThemeColors();

  if (view.status !== 'authenticated') {
    return (
      <AppScreen>
        <StateBlock>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
            {view.labels.signedOut}
          </Text>
        </StateBlock>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <AppHeader />
      <ScrollView>
        <Column spacing={12} style={{ padding: 16, paddingBottom: 32 }}>
          <Row spacing={8} alignment="end">
            <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.labels.title}</Text>
            <Spacer flexible />
            {view.countLabel === null ? null : (
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.countLabel}</Text>
            )}
          </Row>
          <ChipRow options={view.cityOptions} value={view.city} onChange={view.changeCity} />
          {view.citiesFailed ? (
            <Row spacing={8} alignment="center">
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.labels.citiesError}</Text>
              <Spacer flexible />
              <AppButton label={view.labels.retry} variant="ghost" onPress={view.retryCities} />
            </Row>
          ) : null}
          <ChipRow options={view.tabOptions} value={view.tab} onChange={view.changeTab} />
          {view.failed ? (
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
          ) : view.rows.length === 0 ? (
            <StateBlock>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>{view.labels.empty}</Text>
            </StateBlock>
          ) : (
            <Panel>
              {view.rows.map((row) => (
                <TripRow key={row.id} row={row} />
              ))}
            </Panel>
          )}
          {view.showPagination ? <AppPagination pagination={view.pagination} /> : null}
        </Column>
      </ScrollView>
    </AppScreen>
  );
}
