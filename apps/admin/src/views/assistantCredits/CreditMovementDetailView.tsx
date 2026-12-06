import { Link, useParams } from 'react-router-dom';
import { Button, RecordNumber } from '@mungini/ui-web';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useCreditMovementDetail } from '@/hooks/moneyDetail/useCreditMovementDetail';

export default function CreditMovementDetailView() {
  const { movementId = '' } = useParams();
  const detail = useCreditMovementDetail(movementId);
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
          <h1 className="text-title font-semibold">{view.lookup('kinds', record.kind)}</h1>
          <p className="text-label text-muted-foreground">{record.ownerName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
        </>
      ) : null}
    />
  );
}
