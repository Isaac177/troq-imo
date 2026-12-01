import { socials } from '@/utils/social/socials';
import SocialGlyph from '@/components/layout/SocialGlyph';

export default function SocialLinks() {
  return (
    <ul className="flex flex-wrap gap-2">
      {socials.map((item) => (
        <li key={item.key}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.name}
            title={item.name}
            className="group flex size-9 items-center justify-center rounded-full bg-background text-muted-foreground transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground hover:shadow-md"
          >
            <SocialGlyph shapes={item.shapes} />
          </a>
        </li>
      ))}
    </ul>
  );
}
