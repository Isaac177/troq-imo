import { Settings2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import NameCell from '@/components/table/NameCell';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useTrustOwnerDetail } from '@/hooks/trustDetail/useTrustOwnerDetail';

export default function TrustDetailView() {
  const { ownerId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useTrustOwnerDetail(ownerId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/seller-trust"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <NameCell name={record.displayName} ownerId={record.id} className="text-title" />
          <p className="text-label text-muted-foreground">{view.lookup('levels', record.verificationLevel)}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.id}`}>{t('openOwner')}</Link></Button>
          <Button size="sm" icon={<Settings2 />} collapseLabel aria-label={t('manage')} title={t('manage')} onClick={() => navigate('/seller-trust', { state: { manage: { ownerId: record.id, displayName: record.displayName } } })}>{t('manage')}</Button>
        </>
      ) : null}
    />
  );
}
