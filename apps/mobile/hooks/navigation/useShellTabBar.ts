import { useWindowDimensions } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { type ShellTab, shellTabs } from '@/types/navigation/shellTabs';
import { plusJakartaSans } from '@/theme/typography';

const barPadding = 8;
const tabGap = 4;

type Options = {
  selected: ShellTab;
};

export const useShellTabBar = ({ selected }: Options) => {
  const colors = useThemeColors();
  const { t } = useTranslation('mobile');
  const { width } = useWindowDimensions();
  const tabWidth = Math.floor((width - barPadding * 2 - tabGap * (shellTabs.length - 1)) / shellTabs.length);

  const tabs = shellTabs.map((item) => {
    const active = item.value === selected;

    return {
      value: item.value,
      label: t(item.label),
      style: {
        width: tabWidth,
        height: 36,
        borderRadius: 8,
        backgroundColor: active ? colors.muted : 'transparent',
      },
      textStyle: {
        color: active ? colors.primary : colors.mutedForeground,
        fontSize: 12,
        fontFamily: plusJakartaSans['500'],
      },
    };
  });

  return {
    borderColor: colors.border,
    tabs,
  };
};
