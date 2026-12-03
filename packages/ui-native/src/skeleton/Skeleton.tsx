import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSkeleton } from './useSkeleton';

type SkeletonProps = {
  className?: string;
};

export const Skeleton = ({ className }: SkeletonProps) => {
  const pulse = useSkeleton();

  return (
    <View className={`overflow-hidden bg-muted ${className ?? ''}`}>
      <Animated.View style={pulse} />
    </View>
  );
};
