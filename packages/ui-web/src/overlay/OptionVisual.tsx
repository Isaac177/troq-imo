import { optionIcon } from '../attribute-field/optionIcons';

type Props = { image?: string | null; icon?: string | null; compact?: boolean };

export const OptionVisual = ({ image, icon, compact }: Props) => {
  if (image) return <img src={image} alt="" className={compact ? 'size-5 shrink-0 rounded object-contain' : 'size-8 shrink-0 rounded-md object-cover'} />;
  if (!icon) return null;
  const Icon = optionIcon(icon);
  return <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />;
};
