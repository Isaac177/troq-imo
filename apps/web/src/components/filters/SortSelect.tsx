'use client';

import { Select } from '@mungini/ui-web';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

export default function SortSelect() {
  const labels = useFilterLabels();
  const params = useFilterParams();
  const searching = params.read('q') !== '';
  const fallback = searching ? 'relevance' : 'newest';
  const options = searching ? labels.sortOptions : labels.sortOptions.filter((option) => option.value !== 'relevance');

  return (
    <div className="w-[168px]">
      <Select options={options} value={params.read('sort') || fallback} onValueChange={(value) => params.setValue('sort', value === fallback ? null : value)} ariaLabel={labels.sort} />
    </div>
  );
}
