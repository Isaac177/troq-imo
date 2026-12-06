import { useNavigate, useParams } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { Button, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { usePlanDetail } from '@/hooks/moneyDetail/usePlanDetail';

export default function PlanDetailView() {
  const { planId = '' } = useParams();
  const navigate = useNavigate();
  const detail = usePlanDetail(planId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/plans"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{detail.name}</h1>
          <p className="text-label text-muted-foreground">{record.code}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          <Button size="sm" icon={<Pencil />} collapseLabel aria-label={t('edit')} title={t('edit')} onClick={() => navigate('/plans', { state: { edit: record.id } })}>{t('edit')}</Button>
        </>
      ) : null}
    />
  );
}
