import { Link, useParams } from 'react-router-dom';
import { Coins } from 'lucide-react';
import { Button, StatusDot } from '@mungini/ui-web';
import CreditAdjustDialog from '@/components/assistantConsumption/CreditAdjustDialog';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useConsumptionOwnerDetail } from '@/hooks/moneyDetail/useConsumptionOwnerDetail';

export default function ConsumptionOwnerDetailView() {
  const { ownerId = '' } = useParams();
  const detail = useConsumptionOwnerDetail(ownerId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <>
      <RecordDetailLayout
        view={view}
        backTo="/assistant-consumption"
        fields={detail.fields}
        figures={detail.figures}
        header={record ? (
          <>
            <h1 className="text-title font-semibold">{record.ownerName}</h1>
            <p className="text-label text-muted-foreground">{t('subtitle')}</p>
          </>
        ) : null}
        badges={record ? (
          <>
            <StatusDot tone={record.assistantEnabled ? 'success' : 'danger'} label={record.assistantEnabled ? t('fields.enabled') : t('fields.disabled')} />
            <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
            {detail.canAdjust ? (
              <Button variant="outlinePositive" size="sm" icon={<Coins />} collapseLabel aria-label={t('adjust')} title={t('adjust')} onClick={() => detail.adjust.openFor(record)}>{t('adjust')}</Button>
            ) : null}
          </>
        ) : null}
      />
      <CreditAdjustDialog view={detail.adjust} />
    </>
  );
}
