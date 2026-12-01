import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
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
    {
      key: 'applicant',
      header: view.labels.application,
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'truncate font-medium')}>{row.displayName}</p>
          <p className="truncate text-label text-muted-foreground">{row.applicantName || row.applicantEmail || row.applicantUserId}</p>
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={tones[row.status] ?? 'muted'} label={view.labels.statusLabel(row.status)} /></div>
        </div>
      ),
    },
    {
      key: 'status',
      header: view.labels.status,
      hideBelow: 'sm',
      cell: (row) => <StatusDot tone={tones[row.status] ?? 'muted'} label={view.labels.statusLabel(row.status)} />,
      align: 'right',
    },
    {
      key: 'submitted',
      header: view.labels.submitted,
      cell: (row) => (row.submittedAt ? row.submittedAt.slice(0, 10) : ''),
      align: 'right',
      hideBelow: 'sm',
    },
  ];

  return columns;
};
