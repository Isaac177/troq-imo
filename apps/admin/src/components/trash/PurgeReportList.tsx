import type { PurgeReport } from '@/types/trash/trash';

type Props = { report: PurgeReport; rowsLabel: string; filesLabel: string; totalLabel: string };

export default function PurgeReportList({ report, rowsLabel, filesLabel, totalLabel }: Props) {
  return (
    <div className="flex flex-col gap-1 text-body">
      <ul className="flex max-h-56 flex-col divide-y divide-border overflow-y-auto">
        {report.counts.map((entry) => (
          <li key={entry.table} className="flex items-center justify-between gap-3 py-1">
            <span className="truncate text-muted-foreground">{entry.table}</span>
            <span className="tabular-nums">{entry.rows}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-center justify-between gap-3 pt-1 font-medium">
        <span>{totalLabel}</span>
        <span className="tabular-nums">{report.total} {rowsLabel}{report.files > 0 ? `, ${report.files} ${filesLabel}` : ''}</span>
      </p>
    </div>
  );
}
