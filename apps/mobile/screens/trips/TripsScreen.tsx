import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import AppHeader from '@/components/navigation/AppHeader';
import TripRow from '@/components/trips/TripRow';
import TripsPagination from '@/components/trips/TripsPagination';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { useTripsScreen } from '@/hooks/trips/useTripsScreen';
import { styles } from './TripsScreen.styles';

export default function TripsScreen() {
  const view = useTripsScreen();
  const colors = useThemeColors();

  if (view.status !== 'authenticated') {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.signedOut}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.foreground }]}>{view.labels.title}</Text>
          {view.total === null ? null : (
            <Text style={[styles.count, { color: colors.mutedForeground }]}>
              {view.labels.tripCount}: {view.total}
            </Text>
          )}
        </View>
        <ChipRow
          options={view.cityOptions}
          value={view.city}
          onChange={view.changeCity}
          accessibilityLabel={view.labels.city}
        />
        {view.citiesFailed ? (
          <View style={styles.inlineError}>
            <Text style={[styles.error, { color: colors.destructive }]}>{view.labels.citiesError}</Text>
            <AppButton label={view.labels.retry} variant="ghost" onPress={view.retryCities} />
          </View>
        ) : null}
        <ChipRow
          options={view.tabOptions}
          value={view.tab}
          onChange={view.changeTab}
          accessibilityLabel={view.labels.filter}
        />
        {view.failed ? (
          <View style={styles.state}>
            <Text style={[styles.message, { color: colors.foreground }]}>{view.labels.error}</Text>
            <AppButton label={view.labels.retry} onPress={view.retry} />
          </View>
        ) : view.loading ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.loading}</Text>
          </View>
        ) : view.rows.length === 0 ? (
          <View style={styles.state}>
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.empty}</Text>
          </View>
        ) : (
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {view.rows.map((row) => (
              <TripRow key={row.id} row={row} />
            ))}
          </View>
        )}
        {view.showPagination ? <TripsPagination pagination={view.pagination} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
