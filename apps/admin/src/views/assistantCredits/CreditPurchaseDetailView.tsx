import { Link, useParams } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useCreditPurchaseDetail } from '@/hooks/moneyDetail/useCreditPurchaseDetail';

export default function CreditPurchaseDetailView() {
  const { purchaseId = '' } = useParams();
  const detail = useCreditPurchaseDetail(purchaseId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/assistant-credits"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{record.ownerName}</h1>
          <p className="text-label text-muted-foreground">{record.phone}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
        </>
      ) : null}
    />
  );
}
