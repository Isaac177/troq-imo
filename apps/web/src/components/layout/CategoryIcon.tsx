import { iconByName } from '@/utils/icons/iconByName';
import type { CategoryItem } from '@/types/layout/header';

type Props = { item: CategoryItem; className: string };

export default function CategoryIcon({ item, className }: Props) {
  if (item.imageUrl) return <img src={item.imageUrl} alt="" className={`${className} object-contain`} loading="lazy" />;
  const Icon = iconByName(item.icon);
  return <Icon className={`${className} text-muted-foreground`} aria-hidden="true" />;
}
