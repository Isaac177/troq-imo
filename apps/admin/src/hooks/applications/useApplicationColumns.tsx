import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
import { formatIsoDay } from '@mungini/utils';
import NameCell from '@/components/table/NameCell';
import { cell, clip } from '@/utils/table/compact';
import type { AdminApplicationView } from '@/services/admin/admin.api';
import type { useApplications } from './useApplications';

const tones: Record<string, 'neutral' | 'info' | 'success' | 'danger' | 'muted'> = {
  DRAFT: 'neutral',
  PENDING_REVIEW: 'info',
  APPROVED: 'success',
  REJECTED: 'danger',
  WITHDRAWN: 'muted',
};

export const useApplicationColumns = (view: ReturnType<typeof useApplications>) => {
  const columns: TableColumn<AdminApplicationView>[] = [
    { key: 'record', header: view.labels.recordNumber, className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'name', header: view.labels.owner, className: clip('max-w-[200px]'), cell: (row) => <span className={cn(textTones.identity, 'font-medium')}>{row.displayName}</span> },
    { key: 'applicant', header: view.labels.application, hideBelow: 'sm', className: clip('max-w-[220px]'), cell: (row) => <NameCell name={row.applicantName || row.applicantEmail || row.applicantUserId} src={row.applicantAvatarUrl} className="font-normal text-muted-foreground" /> },
    { key: 'status', header: view.labels.status, className: cell, cell: (row) => <StatusDot tone={tones[row.status] ?? 'muted'} label={view.labels.statusLabel(row.status)} /> },
    { key: 'submitted', header: view.labels.submitted, align: 'right', hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums">{row.submittedAt ? formatIsoDay(row.submittedAt.slice(0, 10)) : ''}</span> },
  ];

  return columns;
};
