import { useParams } from 'react-router-dom';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import NameCell from '@/components/table/NameCell';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useGuestDetail } from '@/hooks/guestDetail/useGuestDetail';

export default function GuestDetailView() {
  const { userId = '' } = useParams();
  const detail = useGuestDetail(userId);
  const { view, record } = detail;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/guests"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <NameCell name={detail.name} userId={record.id} className="text-title" />
          <p className="text-label text-muted-foreground">{record.email ?? record.phone ?? ''}</p>
        </>
      ) : null}
      badges={record ? <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> : null}
    />
  );
}
