import type { ReactNode } from 'react';
import Animated, { SlideInRight, SlideOutRight, type SharedValue } from 'react-native-reanimated';
import { Screen } from '@mungini/ui-native';
import BackTopBar from '@/components/navigation/BackTopBar';
import { useSectionBack } from '@/hooks/account/useSectionBack';

type Props = {
  title: string;
  backLabel: string;
  scrollY: SharedValue<number>;
  onClose: () => void;
  children: ReactNode;
};

export default function SectionFrame({ title, backLabel, scrollY, onClose, children }: Props) {
  useSectionBack(onClose);

  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top', 'bottom']}>
        <BackTopBar name={title} backLabel={backLabel} onBack={onClose} scrollY={scrollY} />
        {children}
      </Screen>
    </Animated.View>
  );
}
