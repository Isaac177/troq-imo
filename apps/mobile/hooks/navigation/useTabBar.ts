import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@mungini/i18n';
import { shellTabs, type ShellTab } from '@/types/navigation/shellTabs';

type Options = {
  selected: ShellTab;
  onSelect: (tab: ShellTab) => void;
};

export const useTabBar = ({ selected, onSelect }: Options) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('mobile');

  return {
    bottomInset: insets.bottom,
    tabs: shellTabs.map((tab) => ({
      value: tab.value,
      icon: tab.icon,
      label: t(tab.label),
      active: tab.value === selected,
      select: () => onSelect(tab.value),
    })),
  };
};
