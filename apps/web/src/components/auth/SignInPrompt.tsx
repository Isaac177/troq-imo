'use client';

import { Button } from '@mungini/ui-web';
import type { AuthIntentKind } from '@/types/auth/auth';
import { useSignInPrompt } from '@/hooks/auth/useSignInPrompt';

type Props = { kind: AuthIntentKind; auto?: boolean };

export default function SignInPrompt({ kind, auto = false }: Props) {
  const prompt = useSignInPrompt(kind, auto);

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-body text-muted-foreground">{prompt.message}</p>
      <div className="flex gap-2">
        <Button variant="primary" size="sm" onClick={prompt.openLogin}>
          {prompt.signIn}
        </Button>
        <Button variant="outline" size="sm" onClick={prompt.openRegister}>
          {prompt.register}
        </Button>
      </div>
    </div>
  );
}
