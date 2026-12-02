'use client';

import FacetChecks from '@/components/filters/FacetChecks';
import FacetFlags from '@/components/filters/FacetFlags';
import FacetRange from '@/components/filters/FacetRange';
import type { FilterGroupView } from '@/types/filters/filters';

type Props = { group: FilterGroupView; minLabel: string; maxLabel: string };

export default function FilterGroupBody({ group, minLabel, maxLabel }: Props) {
  if (group.kind === 'checks') return <FacetChecks param={group.key} options={group.options} />;
  if (group.kind === 'range') return <FacetRange minParam={group.minParam} maxParam={group.maxParam} unit={group.unit} plain={group.plain} range={group.range} minLabel={minLabel} maxLabel={maxLabel} />;
  return <FacetFlags flags={group.flags} />;
}
