import { Num, RecordNumber, StatusDot, cn, type TableColumn } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatCharge, formatDateTime, formatIsoDay, formatUsd } from '@mungini/utils';
import NameCell from '@/components/table/NameCell';
import type { ColumnDef, DetailRow } from '@/types/detail/detail';

type Labels = { header: (key: string) => string; status: (code: string) => string; code?: (code: string) => string; yes: string; no: string; language: string; timezone: string };

const cell = 'py-1.5 whitespace-nowrap';
const text = (value: unknown) => (value === null || value === undefined ? '' : String(value));

const render = (def: ColumnDef, row: DetailRow, labels: Labels) => {
  const value = row[def.key];
  if (value === null || value === undefined || value === '') return <span className="text-muted-foreground">-</span>;
  switch (def.kind) {
    case 'datetime': return <span className="tabular-nums">{formatDateTime(String(value), labels.timezone)}</span>;
    case 'date': return <span className="tabular-nums">{formatIsoDay(String(value).slice(0, 10))}</span>;
    case 'money': return <span className="tabular-nums">{formatCdf(Number(value), labels.language, 0)}</span>;
    case 'charge': return <span className="tabular-nums">{formatCharge(Number(value), text(row.currency), labels.language)}</span>;
    case 'usd': return <span className="tabular-nums">{formatUsd(Number(value), labels.language)}</span>;
    case 'number': return <span className="tabular-nums"><Num value={Number(value)} /></span>;
    case 'percent': return <span className="tabular-nums">{Math.round(Number(value) * 100)}%</span>;
    case 'bps': return <span className="tabular-nums">{(Number(value) / 100).toFixed(2)}%</span>;
    case 'code': return <span>{labels.code ? labels.code(String(value)) : String(value)}</span>;
    case 'bool': return <span>{value ? labels.yes : labels.no}</span>;
    case 'status': return <StatusDot tone={statusToneFor(String(value))} label={labels.status(String(value))} />;
    case 'record': return <RecordNumber value={String(value)} />;
    case 'json': return <span className="block max-w-[260px] truncate font-mono text-label text-muted-foreground">{JSON.stringify(value)}</span>;
    case 'person': {
      const person = def.person;
      const id = person ? text(row[person.id]) : '';
      return <NameCell name={text(value)} ownerId={person?.type === 'owner' ? id : null} userId={person?.type === 'user' ? id : null} />;
    }
    default: return <span>{text(value)}</span>;
  }
};

export const detailColumns = (defs: ColumnDef[], labels: Labels): TableColumn<DetailRow>[] =>
  defs.map((def) => ({
    key: def.key,
    header: labels.header(def.key),
    hideBelow: def.hideBelow,
    align: def.kind === 'money' || def.kind === 'charge' || def.kind === 'usd' || def.kind === 'number' || def.kind === 'percent' || def.kind === 'bps' ? 'right' : 'left',
    className: cn(cell, def.kind === 'text' || def.kind === 'person' || def.kind === 'json' ? 'max-w-[240px] truncate' : ''),
    cell: (row) => render(def, row, labels),
  }));
