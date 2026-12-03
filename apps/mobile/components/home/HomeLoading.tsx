import { View } from 'react-native';
import PostCardSkeleton from '@/components/home/PostCardSkeleton';

const rows = [0, 1, 2];

export default function HomeLoading() {
  return (
    <View>
      {rows.map((row) => (
        <View key={row} className="flex-row">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </View>
      ))}
    </View>
  );
}
