import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section, Skeleton } from '@mungini/ui-web';
import AssistantTaskBody from '@/components/assistant/AssistantTaskBody';
import { useAssistantTask } from '@/hooks/assistant/useAssistantTask';

export default function AssistantTaskView() {
  const view = useAssistantTask();
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/assistant"><ArrowLeft aria-hidden="true" />{t('back')}</Link></Button>
      {view.loading ? <Skeleton shape="block" aria-label={t('loading')} /> : null}
      {view.error ? <p role="alert" className="text-body text-destructive">{view.error}</p> : null}
      {view.detail ? <Section title={t('title')}><AssistantTaskBody view={view} /></Section> : null}
    </div>
  );
}
