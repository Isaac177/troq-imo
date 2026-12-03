import { PhoneField, TextField } from '@mungini/ui-native';
import { useAuthContactField } from '@/hooks/auth/useAuthContactField';

type Props = { login?: boolean; disabled?: boolean };

export default function AuthContactField({ login = false, disabled = false }: Props) {
  const field = useAuthContactField();

  if (field.channel === 'email') {
    return (
      <TextField
        label={field.label}
        value={field.email}
        onChangeText={field.setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={login ? 'username' : 'email'}
        editable={!disabled}
        maxLength={254}
      />
    );
  }

  return <PhoneField label={field.label} value={field.phone} onChange={field.setPhone} editable={!disabled} />;
}
