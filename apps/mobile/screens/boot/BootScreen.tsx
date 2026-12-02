import { Text } from '@expo/ui';
import AppScreen from '@/components/layout/AppScreen';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import StateBlock from '@/components/common/StateBlock';
import { useBootScreen } from '@/hooks/session/useBootScreen';
import { plusJakartaSans } from '@/theme/typography';

export default function BootScreen() {
  const view = useBootScreen();

  return (
    <AppScreen>
      <StateBlock>
        <LoadingSpinner color={view.spinnerColor} />
        <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: view.labelColor, fontSize: 12 }}>{view.label}</Text>
      </StateBlock>
    </AppScreen>
  );
}
