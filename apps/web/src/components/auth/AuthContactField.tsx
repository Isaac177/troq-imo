'use client';

import { Input, PhoneField } from '@mungini/ui-web';
import { useAuthContactField } from '@/hooks/auth/useAuthContactField';

type Props = { login?: boolean; disabled?: boolean };

export default function AuthContactField({ login = false, disabled = false }: Props) {
  const field = useAuthContactField();

  return (
    <label className="flex flex-col gap-1 text-label text-muted-foreground">
      {field.label}
      {field.channel === 'email' ? (
        <Input
          type="email"
          inputMode="email"
          value={field.email}
          onChange={(event) => field.setEmail(event.target.value)}
          autoComplete={login ? 'username' : 'email'}
          disabled={disabled}
          maxLength={254}
        />
      ) : (
        <PhoneField value={field.phone} onChange={field.setPhone} fixedCountry="CD" disabled={disabled} />
      )}
    </label>
  );
}
