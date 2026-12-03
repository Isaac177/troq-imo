import { View } from 'react-native';
import { Button, PickerField, Sheet, TextField } from '@mungini/ui-native';
import ChoiceChips from '@/components/home/filters/ChoiceChips';
import FilterSection from '@/components/home/filters/FilterSection';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';
import { useFiltersSheet } from '@/hooks/home/useFiltersSheet';

export default function FiltersSheet({ view }: { view: HomeScreenView }) {
  const sheet = useFiltersSheet({ open: view.filtersOpen, applied: view.advanced, onApply: view.applyAdvanced, onClose: view.closeFilters });
  const { draft, labels } = sheet;

  return (
    <Sheet
      visible={view.filtersOpen}
      title={labels.title}
      closeLabel={labels.close}
      onClose={view.closeFilters}
      footer={
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button label={labels.clear} variant="outline" onPress={sheet.clear} fullWidth />
          </View>
          <View className="flex-[2]">
            <Button label={labels.show} onPress={sheet.apply} fullWidth />
          </View>
        </View>
      }
    >
      <View className="gap-5 px-2 py-3">
        <FilterSection title={labels.sort}>
          <ChoiceChips items={sheet.sorts} value={draft.sort} onChange={sheet.changeSort} label={labels.sort} />
        </FilterSection>
        <FilterSection title={labels.price}>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <TextField label={labels.min} value={draft.priceMin} onChangeText={sheet.changePriceMin} keyboardType="number-pad" inputMode="numeric" maxLength={12} />
            </View>
            <View className="flex-1">
              <TextField label={labels.max} value={draft.priceMax} onChangeText={sheet.changePriceMax} keyboardType="number-pad" inputMode="numeric" maxLength={12} />
            </View>
          </View>
        </FilterSection>
        <FilterSection title={labels.posted}>
          <ChoiceChips items={sheet.posted} value={draft.postedWithin === null ? '' : String(draft.postedWithin)} onChange={sheet.changePosted} label={labels.posted} />
        </FilterSection>
        <FilterSection title={labels.badge}>
          <ChoiceChips items={sheet.badges} value={draft.badge ?? ''} onChange={sheet.changeBadge} label={labels.badge} />
        </FilterSection>
        {sheet.regions.length > 0 ? (
          <FilterSection title={labels.region}>
            <PickerField options={sheet.regionOptions} value={draft.region ?? ''} onChange={sheet.changeRegion} placeholder={labels.any} accessibilityLabel={labels.region} />
          </FilterSection>
        ) : null}
      </View>
    </Sheet>
  );
}
