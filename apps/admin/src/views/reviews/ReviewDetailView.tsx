import { Link, useParams } from 'react-router-dom';
import { Button, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useReviewDetail } from '@/hooks/stayDetail/useReviewDetail';

export default function ReviewDetailView() {
  const { reviewId = '' } = useParams();
  const detail = useReviewDetail(reviewId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/reviews"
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
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          {record.propertyId ? <Button asChild variant="outline" size="sm"><Link to={`/properties/${record.propertyId}`}>{t('openProperty')}</Link></Button> : null}
          {record.reservationId ? <Button asChild variant="outline" size="sm"><Link to={`/reservations/${record.reservationId}`}>{t('openReservation')}</Link></Button> : null}
          {record.guestId ? <Button asChild variant="outline" size="sm"><Link to={`/guests/${record.guestId}`}>{t('openGuest')}</Link></Button> : null}
        </>
      ) : null}
    />
  );
}
