import { Link, useParams } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useReservationDetail } from '@/hooks/stayDetail/useReservationDetail';

export default function ReservationDetailView() {
  const { reservationId = '' } = useParams();
  const detail = useReservationDetail(reservationId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/reservations"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{record.propertyName}</h1>
          <p className="text-label text-muted-foreground">{record.guestName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} />
          {record.propertyId ? <Button asChild variant="outline" size="sm"><Link to={`/properties/${record.propertyId}`}>{t('openProperty')}</Link></Button> : null}
          {record.ownerId ? <Button asChild variant="outline" size="sm"><Link to={`/owners/${record.ownerId}`}>{t('openOwner')}</Link></Button> : null}
          {record.guestId ? <Button asChild variant="outline" size="sm"><Link to={`/guests/${record.guestId}`}>{t('openGuest')}</Link></Button> : null}
        </>
      ) : null}
    />
  );
}
