import { ChevronLeft, Search } from 'lucide-react';
import { Button, ChatSafetyMenu, ChatThread, ConversationList, EmptyState, Input, SupportIcon, SegmentedControl, Section, Select, cn } from '@mungini/ui-web';
import { useOwnerChat } from '@/hooks/chat/useOwnerChat';
import { useCityTimezone } from '@/hooks/cases/useCityTimezone';

export default function MessagesView() {
  const timezone = useCityTimezone();
  const view = useOwnerChat(timezone);

  return (
    <Section
      title={view.labels.title}
      description={view.labels.subtitle}
      actions={
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          {view.owners.length > 1 ? <Select options={view.owners} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.owner} /> : null}
          <Button variant="outline" size="sm" collapseLabel icon={<SupportIcon />} loading={view.starting} aria-label={view.labels.support} title={view.labels.support} onClick={() => void view.contactSupport()}>
            {view.labels.support}
          </Button>
        </div>
      }
    >
      <div className="grid h-[70dvh] min-h-[420px] gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
        <section className={cn('flex min-h-0 flex-col gap-3', view.selected ? 'hidden md:flex' : 'flex')} aria-label={view.labels.list}>
          <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
          <SegmentedControl items={view.filters} value={view.filter} onChange={view.setFilter} ariaLabel={view.labels.list} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ConversationList items={view.items} selectedId={view.selected} onSelect={view.select} loading={view.list.loading} empty={view.labels.empty} />
          </div>
        </section>
        <section className={cn('min-h-0 flex-col gap-3', view.selected ? 'flex' : 'hidden md:flex')}>
          {view.selected ? (
            <>
              <Button variant="ghost" size="sm" className="self-start md:hidden" icon={<ChevronLeft />} onClick={() => view.select(null)}>
                {view.labels.back}
              </Button>
              <div className="min-h-0 flex-1">
                <ChatThread
                  bubbles={view.bubbles}
                  labels={view.labels.thread}
                  loading={view.thread.loading}
                  sending={view.thread.sending}
                  closed={view.closed}
                  blocked={view.blocked}
                  header={<ChatSafetyMenu state={view.safety} labels={view.safetyLabels} />}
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
    </Section>
  );
}
