'use client';

import { Button } from '@mungini/ui-web';
import SignInPrompt from '@/components/auth/SignInPrompt';
import { usePostEntry } from '@/hooks/post/usePostEntry';

export default function PostEntryView() {
  const entry = usePostEntry();

  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col items-start gap-3 px-3 py-8 md:px-6 md:py-12">
      {entry.status === 'anonymous' ? <SignInPrompt kind="post" auto /> : null}
      {entry.status !== 'anonymous' && !entry.failure ? <p role="status" className="text-body text-muted-foreground">{entry.labels.working}</p> : null}
      {entry.failure ? (
        <>
          <p role="alert" className="text-body text-destructive">{entry.failure}</p>
          <Button variant="primary" size="sm" onClick={entry.retry}>{entry.labels.retry}</Button>
        </>
      ) : null}
    </main>
  );
}
