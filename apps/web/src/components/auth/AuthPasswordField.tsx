'use client';

import { Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import { usePasswordField } from '@/hooks/auth/usePasswordField';

type Props = {
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  invalid?: boolean;
  maxLength?: number;
};

export default function AuthPasswordField({ value, onChange, autoComplete, invalid, maxLength = 128 }: Props) {
  const field = usePasswordField();

  return (
    <Input
      type={field.type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete={autoComplete}
      invalid={invalid}
      maxLength={maxLength}
      trailing={
        <Button
          variant="ghost"
          size="icon"
          aria-label={field.label}
          title={field.label}
          aria-pressed={field.visible}
          icon={field.visible ? <EyeOff /> : <Eye />}
          onClick={field.toggle}
        />
      }
    />
  );
}
