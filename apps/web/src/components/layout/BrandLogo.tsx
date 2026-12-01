import Link from 'next/link';
import { cn } from '@mungini/ui-web';

type Props = { label: string; className?: string };

export default function BrandLogo({ label, className }: Props) {
  return (
    <Link href="/" aria-label={label} className={cn('flex shrink-0 items-center transition-opacity duration-200 ease-in-out hover:opacity-80', className)}>
      <img src="/brand/mungini-logo.svg" alt="" className="h-9 w-[97px] md:h-11 md:w-[118px]" />
    </Link>
  );
}
