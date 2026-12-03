'use client';

import { Search } from 'lucide-react';
import { Input } from '@mungini/ui-web';
import SearchSuggestions from '@/components/search/SearchSuggestions';
import { useSearchSuggestions } from '@/hooks/search/useSearchSuggestions';
import { useHeaderSearch } from '@/hooks/layout/useHeaderSearch';

type Props = { city: string };

export default function HeaderSearch({ city }: Props) {
  const view = useHeaderSearch(city);
  const suggest = useSearchSuggestions(view.term, city);

  return (
    <div className="relative min-w-0 flex-1" onBlur={suggest.close}>
      <form onSubmit={view.submit} role="search" className="flex h-9 overflow-hidden rounded-2xl border-2 border-primary bg-primary transition-shadow duration-200 ease-in-out focus-within:shadow-[0_0_0_3px_hsl(var(--primary)/0.2)] md:h-10">
        <div className="flex min-w-0 flex-1 items-center rounded-2xl bg-background pl-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={view.term}
            autoComplete="off"
            onChange={(event) => view.setTerm(event.target.value)}
            onFocus={suggest.onFocus}
            onKeyDown={suggest.onKeyDown}
            placeholder={view.labels.placeholder}
            aria-label={view.labels.placeholder}
            aria-expanded={suggest.open}
            aria-activedescendant={suggest.active}
            className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-2 focus-visible:ring-0"
          />
        </div>
        <button type="submit" aria-label={view.labels.find} title={view.labels.find} className="flex shrink-0 items-center justify-center gap-1 px-3 text-body font-medium text-primary-foreground transition-colors duration-200 ease-in-out hover:bg-primary-hover md:px-5">
          <span className="hidden sm:inline">{view.labels.find}</span>
          <Search className="size-4 sm:hidden" aria-hidden="true" />
        </button>
      </form>
      {suggest.open ? <SearchSuggestions groups={suggest.groups} active={suggest.active} onPick={suggest.close} /> : null}
    </div>
  );
}
