import { ShieldAlert, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@mungini/ui-web';
import type { AdminPropertyDetailView } from '@/hooks/properties/useAdminPropertyDetail';

type Props = { view: AdminPropertyDetailView };

export default function PropertyAdminActions({ view }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {view.canSuspend ? <Button size="sm" variant="destructive" icon={<ShieldAlert />} onClick={() => view.setSuspendOpen(true)}>{view.labels.suspend}</Button> : null}
      {view.canReinstate ? <Button size="sm" variant="primary" icon={<Undo2 />} loading={view.busy} onClick={() => void view.reinstate()}>{view.labels.reinstate}</Button> : null}
      <Button asChild size="sm" variant="outline"><Link to="/owners">{view.labels.openOwners}</Link></Button>
    </div>
  );
}
