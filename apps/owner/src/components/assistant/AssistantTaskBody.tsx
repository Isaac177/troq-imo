import { Link } from 'react-router-dom';
import { Button, Textarea } from '@mungini/ui-web';
import EvidenceList from '@/components/assistant/EvidenceList';
import type { useAssistantTask } from '@/hooks/assistant/useAssistantTask';

type Props = { view: ReturnType<typeof useAssistantTask> };

export default function AssistantTaskBody({ view }: Props) {
  const t = view.labels.translate;
  const detail = view.detail;
  if (!detail) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-label text-muted-foreground">{t('status')}</p>
        <p className="text-body font-medium text-foreground">{view.statusLabel}</p>
        {view.errorLabel ? <p role="alert" className="text-label text-destructive">{view.errorLabel}</p> : null}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-label text-muted-foreground">{t('request')}</p>
        <p className="whitespace-pre-line text-body text-foreground">{detail.task.request}</p>
      </div>
      {detail.attachments.length > 0 ? (
        <div className="flex flex-col gap-1">
          <p className="text-label text-muted-foreground">{t('attachments')}</p>
          <ul className="flex flex-col">
            {detail.attachments.map((item) => (
              <li key={item.id} className="text-body text-foreground">{item.fileName}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {detail.task.summary ? (
        <div className="flex flex-col gap-1">
          <p className="text-label text-muted-foreground">{t('summary')}</p>
          <p className="whitespace-pre-line text-body text-foreground">{detail.task.summary}</p>
        </div>
      ) : null}
      {view.openQuestions.map((question) => (
        <div key={question.id} className="flex flex-col gap-2 rounded-lg bg-muted px-3 py-3">
          <p className="text-body font-medium text-foreground">{question.prompt}</p>
          <Textarea rows={2} value={view.answers[question.id] ?? ''} onChange={(event) => view.setAnswer(question.id, event.target.value)} placeholder={t('answerPlaceholder')} aria-label={t('answerPlaceholder')} />
          <Button variant="primary" size="sm" className="self-end" loading={view.busy} disabled={!(view.answers[question.id] ?? '').trim()} onClick={() => void view.sendAnswer(question.id)}>{t('sendAnswer')}</Button>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <p className="text-body font-semibold text-foreground">{t('results')}</p>
        {detail.links.length === 0 ? <p className="text-label text-muted-foreground">{t('noResults')}</p> : null}
        <div className="flex flex-wrap gap-2">
          {detail.links.map((link) => (
            <Button key={`${link.recordType}-${link.recordId}`} asChild variant="outline" size="sm"><Link to={link.route}>{view.linkLabel(link.recordType)}</Link></Button>
          ))}
        </div>
      </div>
      {view.observations.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{t('observations')}</p>
          <p className="text-label text-muted-foreground">{t('observationsNote')}</p>
          <ul className="flex flex-col divide-y divide-border">
            {view.observations.map((item) => (
              <li key={item.id} className="flex flex-col gap-1 py-2">
                <p className="text-body font-medium text-foreground">{item.room} - {item.condition}{item.confidence ? ` - ${t('confidence')} ${item.confidence}` : ''}</p>
                {item.description ? <p className="text-body text-foreground">{item.description}</p> : null}
                {item.features.length > 0 ? <p className="text-label text-muted-foreground">{t('features')}: {item.features.join(', ')}</p> : null}
                {item.issues.length > 0 ? <p className="text-label text-muted-foreground">{t('issues')}: {item.issues.join(', ')}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {detail.evidence.length > 0 ? <EvidenceList recordType="offer" recordId={detail.task.id} preloaded={detail.evidence} onChanged={view.refresh} /> : null}
      <div className="flex flex-wrap gap-2">
        {view.canCancel ? <Button variant="outline" size="sm" loading={view.busy} onClick={() => void view.cancel()}>{t('cancel')}</Button> : null}
        {view.canRetry ? <Button variant="primary" size="sm" loading={view.busy} onClick={() => void view.retry()}>{t('retry')}</Button> : null}
      </div>
      {detail.steps.length > 0 ? (
        <div className="flex flex-col gap-1 border-t border-border pt-3">
          <p className="text-body font-semibold text-foreground">{t('steps')}</p>
          <ul className="flex flex-col divide-y divide-border">
            {detail.steps.map((step) => (
              <li key={step.position} className="flex items-center justify-between gap-2 py-2">
                <span className="text-body text-foreground">{view.stepLabel(step.tool)}</span>
                <span className="text-label tabular-nums text-muted-foreground">{view.time(step.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
