import { Column, List, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import AppPagination from '@/components/common/AppPagination';
import ChipRow from '@/components/common/ChipRow';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Panel from '@/components/common/Panel';
import StateBlock from '@/components/common/StateBlock';
import TextInputField from '@/components/common/TextInputField';
import AppScreen from '@/components/layout/AppScreen';
import AppHeader from '@/components/navigation/AppHeader';
import SavedItemRow from '@/components/favorites/SavedItemRow';
import { useSavedScreen } from '@/hooks/favorites/useSavedScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export default function SavedScreen() {
  const view = useSavedScreen();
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
      <List onRefresh={view.refresh}>
        <Column spacing={12} style={{ padding: 16, paddingBottom: 32 }}>
          <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.labels.title}</Text>
          <Panel>
            <Column spacing={12} style={{ padding: 12 }}>
              <TextInputField
                label={view.labels.name}
                value={view.name}
                onChangeText={view.changeName}
                placeholder={view.labels.name}
                autoCapitalize="sentences"
              />
              {view.nameTooLong ? (
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.labels.nameTooLong}</Text>
              ) : null}
              <AppButton label={view.labels.create} busy={view.creating} disabled={!view.canCreate} onPress={view.create} />
            </Column>
          </Panel>
          {view.actionError ? (
            <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.actionError}</Text>
          ) : null}
          {view.listsFailed ? (
            <StateBlock>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.foreground, fontSize: 12, textAlign: 'center' }}>{view.labels.error}</Text>
              <AppButton label={view.labels.retry} onPress={view.retry} />
            </StateBlock>
          ) : view.loadingLists ? (
            <StateBlock>
              <LoadingSpinner color={colors.primary} />
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
                {view.labels.loading}
              </Text>
            </StateBlock>
          ) : view.listOptions.length === 0 ? (
            <StateBlock>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
                {view.labels.emptyLists}
              </Text>
            </StateBlock>
          ) : (
            <Column spacing={12}>
              {view.listOptions.length > 1 ? (
                <ChipRow options={view.listOptions} value={view.selected} onChange={view.selectList} />
              ) : (
                <Text textStyle={{ color: colors.foreground, fontSize: 12, fontFamily: plusJakartaSans['600'] }}>{view.selectedName}</Text>
              )}
              {view.showListPagination ? <AppPagination pagination={view.listPagination} /> : null}
              {view.itemsFailed ? (
                <StateBlock>
                  <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.foreground, fontSize: 12, textAlign: 'center' }}>{view.labels.error}</Text>
                  <AppButton label={view.labels.retry} onPress={view.retry} />
                </StateBlock>
              ) : view.loadingItems ? (
                <StateBlock>
                  <LoadingSpinner color={colors.primary} />
                  <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
                    {view.labels.loading}
                  </Text>
                </StateBlock>
              ) : view.emptyItems ? (
                <StateBlock>
                  <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
                    {view.labels.emptyItems}
                  </Text>
                </StateBlock>
              ) : (
                <Panel>
                  {view.rows.map((row) => (
                    <SavedItemRow key={row.propertyId} row={row} />
                  ))}
                </Panel>
              )}
              {view.showItemPagination ? <AppPagination pagination={view.itemPagination} /> : null}
            </Column>
          )}
        </Column>
      </List>
    </AppScreen>
  );
}
