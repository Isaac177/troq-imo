import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';
import { useAssistantShortcut } from '@/hooks/layout/useAssistantShortcut';

export default function AssistantShortcut() {
  const view = useAssistantShortcut();
  if (!view.visible) return null;
  return (
    <Button asChild variant="outline" size="default" className="animate-rise">
      <Link to={view.href} aria-label={view.label} title={view.label}>
        <Sparkles aria-hidden="true" />
        <span className="hidden sm:inline">{view.label}</span>
      </Link>
    </Button>
  );
}
