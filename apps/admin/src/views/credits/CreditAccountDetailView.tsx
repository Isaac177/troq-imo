import { Link, useNavigate, useParams } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useCreditAccountDetail } from '@/hooks/moneyDetail/useCreditAccountDetail';

export default function CreditAccountDetailView() {
  const { ownerId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useCreditAccountDetail(ownerId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/credits"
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
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button>
          <Button size="sm" icon={<Settings2 />} collapseLabel aria-label={t('manage')} title={t('manage')} onClick={() => navigate('/credits', { state: { open: record.ownerId } })}>{t('manage')}</Button>
        </>
      ) : null}
    />
  );
}
