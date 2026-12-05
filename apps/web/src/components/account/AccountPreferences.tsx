'use client';

import { ThemeToggle } from '@mungini/ui-web';
import LanguagePicker from '@/components/layout/LanguagePicker';
import { useAccountPreferences } from '@/hooks/account/useAccountPreferences';

export default function AccountPreferences({ languages }: { languages: string[] }) {
  const preferences = useAccountPreferences();

  return (
    <div className="flex items-center justify-end gap-1 md:hidden">
      <LanguagePicker languages={languages} change={preferences.changeLanguage} />
      <ThemeToggle lightLabel={preferences.labels.light} darkLabel={preferences.labels.dark} />
    </div>
  );
}
