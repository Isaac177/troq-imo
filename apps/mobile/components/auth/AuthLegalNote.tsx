import { Text } from '@mungini/ui-native';
import { useAuthLegal } from '@/hooks/auth/useAuthLegal';

export default function AuthLegalNote() {
  const legal = useAuthLegal();
  return (
    <Text variant="label" color="muted" className="text-center">
      {legal.prefix}{' '}
      <Text variant="label" color="default" className="underline" accessibilityRole="link" onPress={legal.openTerms}>{legal.terms}</Text>{' '}
      {legal.and}{' '}
      <Text variant="label" color="default" className="underline" accessibilityRole="link" onPress={legal.openPrivacy}>{legal.privacy}</Text>.
    </Text>
  );
}
