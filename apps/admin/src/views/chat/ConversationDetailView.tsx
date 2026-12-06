import { Link, useParams } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useConversationDetail } from '@/hooks/chatDetail/useConversationDetail';

export default function ConversationDetailView() {
  const { conversationId = '' } = useParams();
  const detail = useConversationDetail(conversationId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/messages"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{record.userName ?? record.ownerName ?? record.recordNumber}</h1>
          <p className="text-label text-muted-foreground">{record.subjectTitle ?? view.lookup('codes', record.kind)}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <RecordNumber value={record.recordNumber} />
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          {detail.subjectLink ? <Button asChild variant="outline" size="sm"><Link to={detail.subjectLink}>{t('openSubject')}</Link></Button> : null}
          <Button asChild size="sm" icon={<MessagesSquare />} collapseLabel aria-label={t('openThread')} title={t('openThread')}><Link to={`/messages?conversation=${record.id}`}>{t('openThread')}</Link></Button>
        </>
      ) : null}
    />
  );
}
