import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from '@mungini/i18n';

const copiedResetMs = 1800;

export const useRecordNumber = (value: string) => {
  const { t } = useTranslation('mobile');
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const copy = () => {
    void Clipboard.setStringAsync(value)
      .then(() => {
        setCopied(true);
        if (resetTimer.current) clearTimeout(resetTimer.current);
        resetTimer.current = setTimeout(() => setCopied(false), copiedResetMs);
      })
      .catch(() => setCopied(false));
  };

  const buttonLabel = copied ? t('recordNumber.copied') : t('recordNumber.copy');

  return {
    label: t('recordNumber.label'),
    valueFontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    buttonLabel,
    copied,
    copy,
  };
};
