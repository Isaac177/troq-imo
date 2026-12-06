import { Link, useParams } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useTaskDetail } from '@/hooks/stayDetail/useTaskDetail';

export default function TaskDetailView() {
  const { taskId = '' } = useParams();
  const detail = useTaskDetail(taskId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/tasks"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{view.lookup('codes', record.taskType)}</h1>
          <p className="text-label text-muted-foreground">{record.propertyName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} />
          {record.propertyId ? <Button asChild variant="outline" size="sm"><Link to={`/properties/${record.propertyId}`}>{t('openProperty')}</Link></Button> : null}
          {record.reservationId ? <Button asChild variant="outline" size="sm"><Link to={`/reservations/${record.reservationId}`}>{t('openReservation')}</Link></Button> : null}
        </>
      ) : null}
    />
  );
}
