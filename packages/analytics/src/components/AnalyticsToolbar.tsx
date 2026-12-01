import { Select } from '@mungini/ui-web';
import type { AnalyticsPage } from '../hooks/useAnalytics';

export default function AnalyticsToolbar({ view }: { view: AnalyticsPage }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="w-full sm:w-[190px]">
        <Select options={view.rangeOptions} value={String(view.days)} onValueChange={(value) => view.setDays(Number(value) as 7 | 14 | 30 | 90)} ariaLabel={view.labels.range} />
      </div>
      {view.showOwnerFilter && view.ownerOptions.length > 1 ? (
        <div className="w-full sm:w-[220px]">
          <Select options={view.ownerOptions} value={view.ownerId || 'all'} onValueChange={(value) => view.setOwner(value === 'all' ? '' : value)} ariaLabel={view.labels.ownerAria} />
        </div>
      ) : null}
      {view.showPropertyFilter && view.propertyOptions.length > 1 ? (
        <div className="w-full sm:w-[240px]">
          <Select options={view.propertyOptions} value={view.propertyId || 'all'} onValueChange={(value) => view.setProperty(value === 'all' ? '' : value)} ariaLabel={view.labels.propertyAria} />
        </div>
      ) : null}
      {view.showPostFilter && view.postOptions.length > 2 ? (
        <div className="w-full sm:w-[260px]">
          <Select options={view.postOptions} value={view.offerId || 'all'} onValueChange={(value) => view.setOffer(value === 'all' ? '' : value)} ariaLabel={view.labels.post} />
        </div>
      ) : null}
      <p className="text-label tabular-nums text-muted-foreground sm:ml-auto">{view.period}</p>
    </div>
  );
}
