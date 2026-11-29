import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { MessageSquare } from 'lucide-react';
import { Pagination } from '@mungini/ui-web';
import PostThreadDialog from '@/components/posts/PostThreadDialog';
import { usePostThreads } from '@/hooks/posts/usePostThreads';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post };

export default function PostThreads({ post }: Props) {
  const view = usePostThreads(post);
  const t = view.t;
  return (
    <div className="border-t border-border pt-3">
      <p className={cn(textTones.count, 'text-body font-semibold')}>{t('conversations')} (<Num value={post.contactCount} />)</p>
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {!view.loading && view.threads.length === 0 ? <p className="mt-2 text-label text-muted-foreground">{t('noConversations')}</p> : null}
      <ul className="mt-2 flex flex-col divide-y divide-border">
        {view.threads.map((thread) => (
          <li key={thread.id}>
            <button type="button" onClick={() => view.open(thread)} className="flex w-full items-center gap-2 py-2 text-left transition-colors duration-200 ease-in-out hover:bg-muted/50">
              <MessageSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className={cn(textTones.identity, 'block truncate text-body font-medium')}>{thread.buyerName}</span>
                <span className="block text-label tabular-nums text-muted-foreground">{view.stamp(thread.lastMessageAt)}</span>
              </span>
              {thread.unreadCount > 0 ? <span className="rounded-full bg-primary px-2 py-0.5 text-micro font-medium text-primary-foreground"><Num value={thread.unreadCount} /></span> : null}
            </button>
          </li>
        ))}
      </ul>
      {view.total > view.pageSize ? <Pagination page={view.page} pageSize={view.pageSize} total={view.total} onPageChange={view.setPage} /> : null}
      <PostThreadDialog view={view} />
    </div>
  );
}
