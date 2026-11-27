import {
  Baby,
  Bath,
  BedDouble,
  BedSingle,
  Building2,
  Castle,
  Crown,
  DoorOpen,
  Home,
  Hotel,
  House,
  Key,
  Mountain,
  Sofa,
  Sparkles,
  Tent,
  TreePalm,
  Users,
  Warehouse,
  Waves,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  Baby,
  Bath,
  BedDouble,
  BedSingle,
  Building2,
  Castle,
  Crown,
  DoorOpen,
  Home,
  Hotel,
  House,
  Key,
  Mountain,
  Sofa,
  Sparkles,
  Tent,
  TreePalm,
  Users,
  Warehouse,
  Waves,
};

type Props = { name: string; className?: string };

export default function CategoryIcon({ name, className }: Props) {
  const Icon = icons[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
