import { IconButton, Moon, SunMedium } from '@mungini/ui-native';
import { useThemeToggle } from '@/hooks/theme/useThemeToggle';

export default function ThemeToggleButton() {
  const theme = useThemeToggle();

  return <IconButton icon={theme.dark ? SunMedium : Moon} label={theme.label} onPress={theme.toggle} />;
}
