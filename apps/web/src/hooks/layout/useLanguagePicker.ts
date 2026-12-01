import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';

export const useLanguagePicker = (languages: string[], change: (language: string) => void) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const names = i18n.getFixedT(i18n.language, 'guestShell', 'languages') as unknown as (key: string, options?: { defaultValue: string }) => string;
  const [open, setOpen] = useState(false);

  return {
    open,
    setOpen,
    current: i18n.language,
    options: languages.map((code) => ({ code, name: names(code, { defaultValue: code.toUpperCase() }) })),
    choose: (code: string) => {
      setOpen(false);
      change(code);
    },
    label: t('chooseLanguage'),
  };
};
