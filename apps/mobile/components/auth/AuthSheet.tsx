import { Sheet } from '@mungini/ui-native';
import AuthPanel from '@/components/auth/AuthPanel';
import { useAuthSheet } from '@/hooks/auth/useAuthSheet';

export default function AuthSheet() {
  const sheet = useAuthSheet();

  return (
    <Sheet visible={sheet.open} title={sheet.title} closeLabel={sheet.closeLabel} onClose={sheet.close}>
      <AuthPanel onSuccess={sheet.complete} />
    </Sheet>
  );
}
