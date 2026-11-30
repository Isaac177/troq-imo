import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';
import HistoryGrid from '@/components/assistant/home/HistoryGrid';
import { useAssistantHistory } from '@/hooks/assistant/useAssistantHistory';

export default function AssistantChatsView() {
  const view = useAssistantHistory();
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/assistant"><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      <HistoryGrid view={view} />
    </div>
  );
}
