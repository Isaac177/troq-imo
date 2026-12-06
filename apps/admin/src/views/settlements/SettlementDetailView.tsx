import { Link, useNavigate, useParams } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useSettlementDetail } from '@/hooks/moneyDetail/useSettlementDetail';

export default function SettlementDetailView() {
  const { settlementId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useSettlementDetail(settlementId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/settlements"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{record.ownerName}</h1>
          <p className="text-label text-muted-foreground">{record.reference}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} />
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to={`/credits/owners/${record.ownerId}`}>{t('openCredit')}</Link></Button>
          {detail.canManage ? (
            <Button size="sm" icon={<Settings2 />} collapseLabel aria-label={t('manage')} title={t('manage')} onClick={() => navigate('/settlements', { state: { open: record.id, ownerId: record.ownerId } })}>{t('manage')}</Button>
          ) : null}
        </>
      ) : null}
    />
  );
}
