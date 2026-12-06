import { ClipboardCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import NameCell from '@/components/table/NameCell';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useApplicationDetail } from '@/hooks/applicationDetail/useApplicationDetail';

export default function ApplicationDetailView() {
  const { applicationId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useApplicationDetail(applicationId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/applications"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <NameCell name={record.displayName} ownerId={record.ownerId} className="text-title" />
          <p className="text-label text-muted-foreground">{view.lookup('kinds', record.kind)}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          {record.ownerId ? <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button> : null}
          {detail.canReview ? (
            <Button size="sm" icon={<ClipboardCheck />} collapseLabel aria-label={t('review')} title={t('review')} onClick={() => navigate('/applications', { state: { review: record.id } })}>{t('review')}</Button>
          ) : null}
        </>
      ) : null}
    />
  );
}
