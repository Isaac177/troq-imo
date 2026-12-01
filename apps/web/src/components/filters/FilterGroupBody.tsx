'use client';

import FacetChecks from '@/components/filters/FacetChecks';
import FacetFlags from '@/components/filters/FacetFlags';
import FacetRange from '@/components/filters/FacetRange';
import FacetThresholds from '@/components/filters/FacetThresholds';
import type { FilterGroupView } from '@/types/filters/filters';
import { thresholdParam } from '@/utils/filters/params';

type Props = { group: FilterGroupView; minLabel: string; maxLabel: string };

export default function FilterGroupBody({ group, minLabel, maxLabel }: Props) {
  if (group.kind === 'checks') return <FacetChecks param={group.key} options={group.options} />;
  if (group.kind === 'thresholds') return <FacetThresholds param={thresholdParam(group.key)} options={group.options} />;
  if (group.kind === 'range') return <FacetRange minParam={group.minParam} maxParam={group.maxParam} unit={group.unit} range={group.range} minLabel={minLabel} maxLabel={maxLabel} />;
  return <FacetFlags flags={group.flags} />;
}
