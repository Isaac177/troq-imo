import { View } from 'react-native';
import { Skeleton } from '@mungini/ui-native';

export default function PostCardSkeleton() {
  return (
    <View className="min-w-0 flex-1 gap-2 px-1.5 pb-5">
      <Skeleton className="aspect-square w-full rounded-card" />
      <View className="gap-1.5">
        <Skeleton className="h-3 w-11/12 rounded-sm" />
        <Skeleton className="h-3 w-1/2 rounded-sm" />
        <Skeleton className="h-2.5 w-2/3 rounded-sm" />
      </View>
    </View>
  );
}
