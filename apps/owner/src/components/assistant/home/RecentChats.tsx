import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';
import HistoryCard from '@/components/assistant/home/HistoryCard';
import type { AssistantHistoryView } from '@/hooks/assistant/useAssistantHistory';

const RECENT_COUNT = 4;

type Props = { view: AssistantHistoryView };

export default function RecentChats({ view }: Props) {
  const recent = view.items.slice(0, RECENT_COUNT);
  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-body font-semibold text-foreground">{view.labels.recent}</h2>
        {view.total > 0 ? <Button asChild variant="ghost" size="sm"><Link to="/assistant/chats">{view.labels.seeAll}</Link></Button> : null}
      </div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {!view.loading && recent.length === 0 && !view.error ? <p className="text-body text-muted-foreground">{view.labels.empty}</p> : null}
      <ul className="flex flex-col">
        {recent.map((item, index) => <HistoryCard key={item.id} item={item} view={view} index={index} />)}
      </ul>
    </section>
  );
}
