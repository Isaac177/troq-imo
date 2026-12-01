import { FileWarning, GitCompare, Home, KeyRound, type LucideIcon } from 'lucide-react';

export const featureIcons: Record<string, LucideIcon> = {
  createRental: KeyRound,
  createSale: Home,
  fixRejected: FileWarning,
  compareDrafts: GitCompare,
};
