import { Button, Dialog, SearchableSelect, SegmentedControl, Textarea } from '@mungini/ui-web';
import { useNewConversation } from '@/hooks/chat/useNewConversation';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; onStarted: (id: string) => Promise<void> };

export default function NewConversationDialog({ open, onOpenChange, onStarted }: Props) {
  const view = useNewConversation(open, onStarted);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={view.labels.title} size="sm">
      <form onSubmit={view.submit} className="flex flex-col gap-3">
        <SegmentedControl items={view.kinds} value={view.kind} onChange={view.changeKind} ariaLabel={view.labels.type} />
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.recipient}
          <SearchableSelect
            options={view.options}
            value={view.recipient}
            onValueChange={view.setRecipient}
            placeholder={view.labels.placeholder}
            searchPlaceholder={view.labels.searchPlaceholder}
            emptyLabel={view.labels.empty}
            search={view.search}
            onSearchChange={view.setSearch}
            loading={view.loading}
            ariaLabel={view.labels.recipient}
          />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.body}
          <Textarea value={view.body} onChange={(event) => view.setBody(event.target.value)} rows={3} maxLength={2000} />
        </label>
        <Button type="submit" variant="primary" loading={view.busy} disabled={!view.canSubmit}>
          {view.labels.start}
        </Button>
      </form>
    </Dialog>
  );
}
