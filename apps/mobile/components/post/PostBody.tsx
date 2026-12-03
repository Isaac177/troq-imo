import { ScrollView, View } from 'react-native';
import { Text } from '@mungini/ui-native';
import PostAmenities from '@/components/post/PostAmenities';
import PostFacts from '@/components/post/PostFacts';
import PostGallery from '@/components/post/PostGallery';
import PostLocation from '@/components/post/PostLocation';
import PostSection from '@/components/post/PostSection';
import PostSeller from '@/components/post/PostSeller';
import PostSummary from '@/components/post/PostSummary';
import type { PostScreenView } from '@/hooks/post/usePostScreen';
import type { PostView } from '@/types/post/post';

type Props = {
  post: PostView;
  labels: PostScreenView['labels'];
  onOpenSeller: (id: string) => void;
};

export default function PostBody({ post, labels, onOpenSeller }: Props) {
  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerClassName="pb-8">
      <PostGallery photos={post.photos} empty={labels.noPhotos} counter={labels.photoCounter} galleryLabel={labels.gallery} closeLabel={labels.close} />
      <View className="gap-4 px-4 pt-4">
        <PostSummary post={post} labels={labels} />
        <PostSeller title={labels.seller} name={post.sellerName} since={post.sellerSince} sinceLabel={labels.memberSince} hint={labels.viewProfile} onPress={() => onOpenSeller(post.sellerId)} />
        {post.description ? (
          <PostSection title={labels.description}>
            <Text variant="body" color="muted" className="leading-5">
              {post.description}
            </Text>
          </PostSection>
        ) : null}
        {post.facts.length > 0 ? (
          <PostSection title={labels.details}>
            <PostFacts facts={post.facts} />
          </PostSection>
        ) : null}
        {post.groups.length > 0 ? (
          <PostSection title={labels.amenities}>
            <PostAmenities groups={post.groups} />
          </PostSection>
        ) : null}
        <PostSection title={labels.location}>
          <PostLocation place={post.locationName} note={post.addressHidden ? labels.addressHidden : labels.approximate} latitude={post.latitude} longitude={post.longitude} mapsLabel={labels.openInMaps} />
        </PostSection>
      </View>
    </ScrollView>
  );
}
