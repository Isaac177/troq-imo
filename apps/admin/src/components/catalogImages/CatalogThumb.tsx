import { amenityIcon } from '@/hooks/amenities/amenityIcons';

type Props = { icon: string; imageUrl?: string | null };

export default function CatalogThumb({ icon, imageUrl }: Props) {
  const Icon = amenityIcon(icon);
  if (imageUrl) return <img src={imageUrl} alt="" className="size-8 shrink-0 rounded-md object-contain" loading="lazy" />;
  return <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />;
}
