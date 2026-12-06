import { Link, useNavigate, useParams } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { CLAIM_CONFIG } from '@/hooks/stayDetail/stayConfigs';
import { useCaseDetail } from '@/hooks/stayDetail/useCaseDetail';

export default function ClaimDetailView() {
  const { caseId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useCaseDetail(CLAIM_CONFIG, caseId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/claims"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{view.lookup('codes', record.caseType)}</h1>
          <p className="text-label text-muted-foreground">{record.propertyName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} />
          {record.reservationId ? <Button asChild variant="outline" size="sm"><Link to={`/reservations/${record.reservationId}`}>{t('openReservation')}</Link></Button> : null}
          {record.ownerId ? <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button> : null}
          {record.guestId ? <Button asChild variant="outline" size="sm"><Link to={`/guests/${record.guestId}`}>{t('openGuest')}</Link></Button> : null}
          {detail.canManage ? (
            <Button size="sm" icon={<Settings2 />} collapseLabel aria-label={t('manage')} title={t('manage')} onClick={() => navigate('/claims', { state: { open: record.id } })}>{t('manage')}</Button>
          ) : null}
        </>
      ) : null}
    />
  );
}
