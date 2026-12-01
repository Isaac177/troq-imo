import { useTranslation } from '@mungini/i18n';

export type ChatCopy = (key: string, options?: Record<string, string | number>) => string;

export const useChatCopy = (): ChatCopy => {
  const { i18n } = useTranslation();
  return i18n.getFixedT(i18n.language, 'chat') as unknown as ChatCopy;
};
