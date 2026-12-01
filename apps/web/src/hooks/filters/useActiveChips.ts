import { useFormatNumber } from '@mungini/ui-web';
import type { FilterChip, FilterGroupView } from '@/types/filters/filters';
import { thresholdParam } from '@/utils/filters/params';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

export const useActiveChips = (groups: FilterGroupView[]): FilterChip[] => {
  const params = useFilterParams();
  const format = useFormatNumber();
  const chips: FilterChip[] = [];
  const search = params.read('q');
  if (search) chips.push({ id: 'q', label: `"${search}"`, remove: () => params.setValue('q', null) });

  for (const group of groups) {
    if (group.kind === 'checks') {
      for (const option of group.options.filter((item) => item.selected)) {
        chips.push({ id: `${group.key}:${option.value}`, label: option.label, remove: () => params.toggleValue(group.key, option.value) });
      }
    }
    if (group.kind === 'thresholds') {
      for (const option of group.options.filter((item) => item.selected)) {
        chips.push({ id: `${group.key}:${option.value}`, label: `${group.title} ${option.label}`, remove: () => params.setValue(thresholdParam(group.key), null) });
      }
    }
    if (group.kind === 'range') {
      const { selectedMin, selectedMax } = group.range;
      if (selectedMin != null || selectedMax != null) {
        const from = selectedMin != null ? format(selectedMin) : '';
        const to = selectedMax != null ? format(selectedMax) : '';
        chips.push({ id: group.key, label: `${group.title} ${from} - ${to} ${group.unit}`.replace('  ', ' '), remove: () => params.setRange(group.minParam, group.maxParam, '', '') });
      }
    }
    if (group.kind === 'flags') {
      for (const flag of group.flags.filter((item) => item.selected)) {
        chips.push({ id: flag.param, label: flag.label, remove: () => params.setValue(flag.param, null) });
      }
    }
  }
  return chips;
};
