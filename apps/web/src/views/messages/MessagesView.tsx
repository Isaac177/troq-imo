'use client';

import { ChevronLeft, Search } from 'lucide-react';
import { Button, ConversationList, EmptyState, Input, SupportIcon, SegmentedControl, cn } from '@mungini/ui-web';
import SignInPrompt from '@/components/auth/SignInPrompt';
import ThreadPane from '@/components/messages/ThreadPane';
import { useMessagesView } from '@/hooks/messages/useMessagesView';

export default function MessagesView() {
  const view = useMessagesView();

  if (view.status === 'anonymous') {
    return (
      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-3 px-3 py-8 md:px-6">
        <SignInPrompt kind="page" auto />
      </main>
    );
  }

  return (
    <main className="mx-auto flex h-[calc(100dvh-140px)] min-h-[480px] w-full max-w-[1280px] flex-col gap-3 px-3 pb-4 pt-2 md:px-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-title font-semibold md:text-[22px]">{view.labels.title}</h1>
          <p className="text-label text-muted-foreground">{view.labels.subtitle}</p>
        </div>
        <Button variant="outline" size="sm" collapseLabel icon={<SupportIcon />} loading={view.starting} aria-label={view.labels.support} title={view.labels.support} onClick={() => void view.contactSupport()}>
          {view.labels.support}
        </Button>
      </header>
      <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[340px_minmax(0,1fr)]">
        <section className={cn('flex min-h-0 flex-col gap-3', view.selected ? 'hidden md:flex' : 'flex')} aria-label={view.labels.list}>
          <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
          <SegmentedControl items={view.filters} value={view.filter} onChange={view.setFilter} ariaLabel={view.labels.list} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ConversationList items={view.items} selectedId={view.selected} onSelect={view.select} loading={view.list.loading} empty={view.labels.empty} />
          </div>
        </section>
        <section className={cn('min-h-0 flex-col gap-3 rounded-card bg-card p-3 md:p-4', view.selected ? 'flex' : 'hidden md:flex')}>
          {view.selected ? (
            <>
              <Button variant="ghost" size="sm" className="self-start md:hidden" icon={<ChevronLeft />} onClick={() => view.select(null)}>
                {view.labels.back}
              </Button>
              <div className="min-h-0 flex-1">
                <ThreadPane conversationId={view.selected} />
              </div>
            </>
          ) : (
            <EmptyState title={view.labels.choose} />
          )}
        </section>
      </div>
    </main>
  );
}
