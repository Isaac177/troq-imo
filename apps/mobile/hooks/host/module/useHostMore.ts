import { useTranslation } from '@mungini/i18n';
import { Bell, Layers, Sparkles, Pencil, Phone, Users } from '@mungini/ui-native';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import type { HostModuleView } from '@/hooks/host/module/useHostModule';

export const useHostMore = (module: HostModuleView) => {
  const { t } = useTranslation('mobileHost');
  const assistant = useNamespaceCopy('ownerAssistant');

  return {
    title: t('module.moreTitle'),
    exit: t('module.exit'),
    sections: [
      {
        key: 'workspace',
        label: t('module.sectionWorkspace'),
        items: [
          { key: 'assistant', label: assistant('title'), icon: Sparkles, onPress: module.openAssistant },
          { key: 'drafts', label: t('module.drafts'), icon: Pencil, onPress: module.openDrafts },
          { key: 'plan', label: t('module.tabPlan'), icon: Layers, onPress: module.openPlan },
          { key: 'team', label: t('module.team'), icon: Users, onPress: module.openTeam },
        ],
      },
      {
        key: 'account',
        label: t('module.sectionAccount'),
        items: [
          { key: 'notifications', label: t('module.notifications'), icon: Bell, onPress: module.openNotifications },
          { key: 'contact', label: t('module.contact'), icon: Phone, onPress: module.openContact },
        ],
      },
    ],
  };
};
