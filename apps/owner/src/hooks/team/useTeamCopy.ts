import { useTranslation } from '@mungini/i18n';
import { ownerTeam as enOwnerTeam } from '@mungini/i18n/locales/en/ownerTeam';
import { ownerTeam as frOwnerTeam } from '@mungini/i18n/locales/fr/ownerTeam';

export const fillTemplate = (template: string, values: Record<string, string>) =>
  template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);

export const useTeamCopy = () => {
  const { i18n } = useTranslation();
  const language = (i18n.resolvedLanguage ?? i18n.language ?? 'en').toLowerCase();
  const french = language.startsWith('fr');
  return { copy: french ? frOwnerTeam : enOwnerTeam, french };
};
