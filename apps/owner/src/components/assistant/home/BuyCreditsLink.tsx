import { Coins } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';

type Props = { label: string };

export default function BuyCreditsLink({ label }: Props) {
  return <Button asChild variant="outline" size="sm" className="self-start"><Link to="/buy-credits"><Coins aria-hidden="true" />{label}</Link></Button>;
}
