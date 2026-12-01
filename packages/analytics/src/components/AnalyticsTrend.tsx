import { cn } from '@mungini/ui-web';
import { CHART_HEIGHT, CHART_WIDTH, useTrendChart } from '../hooks/useTrendChart';
import type { AnalyticsFormat } from '../hooks/useAnalyticsFormat';
import type { AnalyticsDay } from '../types/analytics';

type Props = { series: AnalyticsDay[]; format: AnalyticsFormat; labels: { impressions: string; views: string; contacts: string; inquiries: string; aria: string } };

export default function AnalyticsTrend({ series, format, labels }: Props) {
  const chart = useTrendChart(series, format);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-label text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full bg-tone-count" aria-hidden="true" />{labels.views}</li>
        <li className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full bg-muted-foreground/60" aria-hidden="true" />{labels.impressions}</li>
      </ul>
      <div className="relative">
        <p className="absolute left-0 top-0 text-micro tabular-nums text-muted-foreground">{chart.maxLabel}</p>
        <p className="absolute left-0 top-1/2 -translate-y-1/2 text-micro tabular-nums text-muted-foreground">{chart.halfLabel}</p>
        <div className="relative ml-8 touch-pan-y" onPointerMove={chart.move} onPointerLeave={chart.leave} role="img" aria-label={labels.aria}>
          <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} preserveAspectRatio="none" className="h-44 w-full overflow-visible">
            <g className="text-border" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
              <line x1="0" x2={CHART_WIDTH} y1={CHART_HEIGHT / 2} y2={CHART_HEIGHT / 2} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
              <line x1="0" x2={CHART_WIDTH} y1={CHART_HEIGHT - 1} y2={CHART_HEIGHT - 1} vectorEffect="non-scaling-stroke" />
            </g>
            <path d={chart.area} className="fill-tone-count/10" />
            <path d={chart.impressionsLine} fill="none" className="stroke-muted-foreground/60" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={chart.viewsLine} fill="none" className="stroke-tone-count" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {chart.activeIndex !== null ? <line x1={chart.activeX} x2={chart.activeX} y1="0" y2={CHART_HEIGHT} className="stroke-muted-foreground/50" strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
          </svg>
          {chart.activeIndex !== null ? (
            <>
              <span className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tone-count ring-2 ring-card" style={{ left: `${chart.tooltip?.left}%`, top: `${(chart.activeViewsY / CHART_HEIGHT) * 100}%` }} aria-hidden="true" />
              <div className={cn('pointer-events-none absolute -top-2 z-10 flex min-w-36 -translate-y-full flex-col gap-0.5 rounded-lg bg-foreground px-2.5 py-2 text-micro text-background shadow-lg', (chart.tooltip?.left ?? 0) > 60 ? '-translate-x-full' : '')} style={{ left: `${chart.tooltip?.left}%` }}>
                <p className="font-medium tabular-nums">{chart.tooltip?.day}</p>
                <p className="tabular-nums">{labels.views}: {chart.tooltip?.views}</p>
                <p className="tabular-nums">{labels.impressions}: {chart.tooltip?.impressions}</p>
                <p className="tabular-nums">{labels.contacts}: {chart.tooltip?.contacts}</p>
                <p className="tabular-nums">{labels.inquiries}: {chart.tooltip?.inquiries}</p>
              </div>
            </>
          ) : null}
        </div>
        <div className="ml-8 mt-1 flex justify-between text-micro tabular-nums text-muted-foreground">
          <span>{chart.startLabel}</span>
          <span>{chart.endLabel}</span>
        </div>
      </div>
      <table className="sr-only">
        <thead><tr><th>{labels.aria}</th><th>{labels.views}</th><th>{labels.impressions}</th></tr></thead>
        <tbody>{series.map((day) => <tr key={day.day}><th scope="row">{format.day(day.day)}</th><td>{format.number(day.views)}</td><td>{format.number(day.impressions)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
