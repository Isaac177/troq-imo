import { Link, useNavigate, useParams } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { usePlanPaymentDetail } from '@/hooks/moneyDetail/usePlanPaymentDetail';

export default function PlanPaymentDetailView() {
  const { paymentId = '' } = useParams();
  const navigate = useNavigate();
  const detail = usePlanPaymentDetail(paymentId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/plan-payments"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{record.planName}</h1>
          <p className="text-label text-muted-foreground">{record.ownerName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
          {detail.canManage ? (
            <Button size="sm" icon={<Settings2 />} collapseLabel aria-label={t('manage')} title={t('manage')} onClick={() => navigate('/plan-payments', { state: { open: record.id, search: record.recordNumber } })}>{t('manage')}</Button>
          ) : null}
        </>
      ) : null}
    />
  );
}
