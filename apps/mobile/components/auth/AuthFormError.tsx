import { Text } from '@mungini/ui-native';

export default function AuthFormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text variant="label" color="destructive" accessibilityRole="alert">
      {message}
    </Text>
  );
}
