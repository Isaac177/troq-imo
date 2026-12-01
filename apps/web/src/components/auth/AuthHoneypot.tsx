'use client';

import { Input } from '@mungini/ui-web';
import type { BotGuard } from '@/hooks/auth/useBotGuard';

export default function AuthHoneypot({ guard }: { guard: BotGuard }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0">
      <Input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={guard.honeypot}
        onChange={(event) => guard.setHoneypot(event.target.value)}
      />
    </div>
  );
}
