import { Image } from 'expo-image';
import { iconByName } from '@mungini/ui-native';
import { useCategoryArt } from '@/hooks/home/useCategoryArt';

type Props = {
  icon: string;
  imageUrl: string | null;
  size: number;
  color: string;
  opacity?: number;
  strokeWidth?: number;
};

export default function CategoryArt({ icon, imageUrl, size, color, opacity = 1, strokeWidth }: Props) {
  const art = useCategoryArt(imageUrl);
  const Icon = iconByName(icon);

  if (art.showImage && imageUrl) {
    return <Image source={{ uri: imageUrl }} style={{ width: size, height: size }} contentFit="contain" transition={0} onError={art.onError} />;
  }
  return <Icon size={size} strokeWidth={strokeWidth} color={color} opacity={opacity} />;
}
