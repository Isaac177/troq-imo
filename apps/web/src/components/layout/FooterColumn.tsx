import Link from 'next/link';
import type { FooterLink } from '@/types/social/social';

type Props = { title: string; links: FooterLink[] };

export default function FooterColumn({ title, links }: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <h2 className="text-body font-semibold">{title}</h2>
      <ul className="flex flex-col gap-1.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href} className="text-body text-muted-foreground transition-colors duration-200 ease-in-out hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
