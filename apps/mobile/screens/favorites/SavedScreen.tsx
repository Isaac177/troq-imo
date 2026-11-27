import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import TextInputField from '@/components/common/TextInputField';
import SavedItemRow from '@/components/favorites/SavedItemRow';
import SavedPagination from '@/components/favorites/SavedPagination';
import AppHeader from '@/components/navigation/AppHeader';
import { useSavedScreen } from '@/hooks/favorites/useSavedScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { styles } from './SavedScreen.styles';

export default function SavedScreen() {
  const view = useSavedScreen();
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
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={view.refreshing} onRefresh={view.refresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.foreground }]}>{view.labels.title}</Text>
        </View>
        <View style={[styles.form, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <TextInputField
            label={view.labels.name}
            value={view.name}
            onChangeText={view.changeName}
            placeholder={view.labels.name}
            autoCapitalize="sentences"
          />
          {view.nameTooLong ? (
            <Text style={[styles.inlineError, { color: colors.destructive }]}>{view.labels.nameTooLong}</Text>
          ) : null}
          <AppButton
            label={view.labels.create}
            busy={view.creating}
            disabled={!view.canCreate}
            onPress={view.create}
          />
        </View>
        {view.actionError ? (
          <Text style={[styles.inlineError, { color: colors.destructive }]}>{view.actionError}</Text>
        ) : null}
        {view.listsFailed ? (
          <View style={styles.state}>
            <Text style={[styles.message, { color: colors.foreground }]}>{view.labels.error}</Text>
            <AppButton label={view.labels.retry} onPress={view.retry} />
          </View>
        ) : view.loadingLists ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.loading}</Text>
          </View>
        ) : view.listOptions.length === 0 ? (
          <View style={styles.state}>
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.emptyLists}</Text>
          </View>
        ) : (
          <>
            {view.listOptions.length > 1 ? (
              <ChipRow
                options={view.listOptions}
                value={view.selected}
                onChange={view.selectList}
                accessibilityLabel={view.labels.lists}
              />
            ) : (
              <Text style={[styles.listName, { color: colors.foreground }]}>{view.selectedName}</Text>
            )}
            {view.showListPagination ? <SavedPagination pagination={view.listPagination} /> : null}
            {view.itemsFailed ? (
              <View style={styles.state}>
                <Text style={[styles.message, { color: colors.foreground }]}>{view.labels.error}</Text>
                <AppButton label={view.labels.retry} onPress={view.retry} />
              </View>
            ) : view.loadingItems ? (
              <View style={styles.state}>
                <ActivityIndicator color={colors.primary} />
                <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.loading}</Text>
              </View>
            ) : view.emptyItems ? (
              <View style={styles.state}>
                <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.emptyItems}</Text>
              </View>
            ) : (
              <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
                {view.rows.map((row) => (
                  <SavedItemRow key={row.propertyId} row={row} />
                ))}
              </View>
            )}
            {view.showItemPagination ? <SavedPagination pagination={view.itemPagination} /> : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
