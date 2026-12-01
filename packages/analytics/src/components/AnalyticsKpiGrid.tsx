import AnalyticsKpiCard from './AnalyticsKpiCard';
import type { KpiItem } from '../types/analytics';

type Props = { items: KpiItem[]; caption: string };

export default function AnalyticsKpiGrid({ items, caption }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => <li key={item.key}><AnalyticsKpiCard item={item} /></li>)}
      </ul>
      <p className="text-micro text-muted-foreground">{caption}</p>
    </div>
  );
}
