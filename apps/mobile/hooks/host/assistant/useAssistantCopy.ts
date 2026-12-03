import { useTranslation } from '@mungini/i18n';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';

export const useAssistantCopy = () => {
  const { i18n } = useTranslation();
  const copy = useNamespaceCopy('ownerAssistant');
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = copy(key);
    return text === key ? code : text;
  };

  return {
    copy,
    language: i18n.language.startsWith('fr') ? 'fr' : 'en',
    status: (code: string) => lookup('statuses', code),
    tool: (code: string) => lookup('tools', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = copy(key);
      return text === key ? copy('error') : text;
    },
  };
};

export type AssistantCopy = ReturnType<typeof useAssistantCopy>;
