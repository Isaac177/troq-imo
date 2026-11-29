import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';

type Props = { links: { key: string; route: string; label: string }[] };

export default function ResultLinks({ links }: Props) {
  if (links.length === 0) return null;
  return (
    <div className="flex animate-rise flex-wrap gap-2">
      {links.map((link) => (
        <Button key={link.key} asChild variant="outline" size="sm"><Link to={link.route}>{link.label}<ArrowUpRight aria-hidden="true" /></Link></Button>
      ))}
    </div>
  );
}
