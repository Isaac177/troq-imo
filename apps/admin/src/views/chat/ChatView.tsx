import { Link } from 'react-router-dom';
import { ChevronLeft, FileText, Search, UserCheck, UserMinus, Plus, Lock, LockOpen } from 'lucide-react';
import { Button, ChatThread, ConversationList, EmptyState, Input, SegmentedControl, Section, cn } from '@mungini/ui-web';
import NewConversationDialog from '@/components/chat/NewConversationDialog';
import { useAdminChat } from '@/hooks/chat/useAdminChat';
import { useCityTimezone } from '@/hooks/credits/useCityTimezone';

export default function ChatView() {
  const { timezone } = useCityTimezone();
  const view = useAdminChat(timezone);

  return (
    <Section
      title={view.labels.title}
      description={view.labels.subtitle}
      actions={
        <Button variant="primary" size="sm" collapseLabel icon={<Plus />} aria-label={view.labels.newConversation} title={view.labels.newConversation} onClick={() => view.setNewOpen(true)}>
          {view.labels.newConversation}
        </Button>
      }
    >
      <div className="grid h-[70dvh] min-h-[420px] gap-4 md:grid-cols-[340px_minmax(0,1fr)]">
        <section className={cn('flex min-h-0 flex-col gap-3', view.selected ? 'hidden md:flex' : 'flex')} aria-label={view.labels.list}>
          <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
          <SegmentedControl items={view.statuses} value={view.status} onChange={view.setStatus} ariaLabel={view.labels.list} />
          <SegmentedControl items={view.filters} value={view.filter} onChange={view.setFilter} ariaLabel={view.labels.list} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ConversationList items={view.items} selectedId={view.selected} onSelect={view.select} loading={view.list.loading} empty={view.labels.empty} />
          </div>
        </section>
        <section className={cn('min-h-0 flex-col gap-3', view.selected ? 'flex' : 'hidden md:flex')}>
          {view.selected ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" className="md:hidden" icon={<ChevronLeft />} onClick={() => view.select(null)}>
                  {view.labels.back}
                </Button>
                <div className="ml-auto flex gap-2">
                  <Button asChild variant="outline" size="sm" collapseLabel icon={<FileText />} aria-label={view.labels.details} title={view.labels.details}><Link to={`/messages/conversations/${view.selected}`}>{view.labels.details}</Link></Button>
                  <Button variant="outline" size="sm" collapseLabel icon={view.mine ? <UserMinus /> : <UserCheck />} aria-label={view.labels.assign} title={view.labels.assign} onClick={() => void view.toggleAssign()}>
                    {view.labels.assign}
                  </Button>
                  <Button variant={view.closed ? 'outline' : 'outlineDanger'} size="sm" collapseLabel icon={view.closed ? <LockOpen /> : <Lock />} aria-label={view.labels.status} title={view.labels.status} onClick={() => void view.toggleStatus()}>
                    {view.labels.status}
                  </Button>
                </div>
              </div>
              <div className="min-h-0 flex-1">
                <ChatThread
                  bubbles={view.bubbles}
                  labels={view.labels.thread}
                  loading={view.thread.loading}
                  sending={view.thread.sending}
                  closed={view.closed}
                  error={view.thread.error}
                  hasEarlier={view.thread.hasEarlier}
                  onEarlier={() => void view.thread.earlier()}
                  onRetry={() => void view.thread.reload()}
                  onSend={view.thread.send}
                />
              </div>
            </>
          ) : (
            <EmptyState title={view.labels.choose} />
          )}
        </section>
      </div>
      <NewConversationDialog open={view.newOpen} onOpenChange={view.setNewOpen} onStarted={view.onStarted} />
    </Section>
  );
}
