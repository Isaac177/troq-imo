import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@mungini/i18n';
import { useShellCounts } from '@/hooks/notifications/useShellCounts';
import { shellTabs, type ShellTab } from '@/types/navigation/shellTabs';

type Options = {
  selected: ShellTab;
  onSelect: (tab: ShellTab) => void;
  onPost: () => void;
};

export const useTabBar = ({ selected, onSelect, onPost }: Options) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('mobile');
  const { t: tHost } = useTranslation('mobileHost');
  const counts = useShellCounts();

  return {
    bottomInset: insets.bottom,
    postLabel: tHost('postAd'),
    post: onPost,
    tabs: shellTabs.map((tab) => ({
      value: tab.value,
      icon: tab.icon,
      label: t(tab.label),
      active: tab.value === selected,
      badge: tab.value === 'account' ? counts.notifications + counts.hostMessages : 0,
      select: () => onSelect(tab.value),
    })),
  };
};
