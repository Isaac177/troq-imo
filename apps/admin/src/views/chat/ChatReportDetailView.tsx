import { Link, useNavigate, useParams } from 'react-router-dom';
import { Gavel, MessagesSquare } from 'lucide-react';
import { Button, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import RecordDetailLayout from '@/components/recordDetail/RecordDetailLayout';
import { useChatReportDetail } from '@/hooks/chatDetail/useChatReportDetail';

export default function ChatReportDetailView() {
  const { reportId = '' } = useParams();
  const navigate = useNavigate();
  const detail = useChatReportDetail(reportId);
  const { view, record } = detail;
  const t = view.t;
  return (
    <RecordDetailLayout
      view={view}
      backTo="/message-reports"
      fields={detail.fields}
      figures={detail.figures}
      header={record ? (
        <>
          <h1 className="text-title font-semibold">{view.lookup('codes', record.reasonCode)}</h1>
          <p className="text-label text-muted-foreground">{record.reporterName} - {record.reportedName}</p>
        </>
      ) : null}
      badges={record ? (
        <>
          <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
          <Button asChild variant="outline" size="sm"><Link to={`/messages/conversations/${record.conversationId}`}>{t('openConversation')}</Link></Button>
          <Button asChild variant="outline" size="sm" icon={<MessagesSquare />} collapseLabel aria-label={t('openThread')} title={t('openThread')}><Link to={`/messages?conversation=${record.conversationId}`}>{t('openThread')}</Link></Button>
          {detail.canResolve ? (
            <Button size="sm" icon={<Gavel />} collapseLabel aria-label={t('resolve')} title={t('resolve')} onClick={() => navigate('/message-reports', { state: { open: record.id } })}>{t('resolve')}</Button>
          ) : null}
        </>
      ) : null}
    />
  );
}
