import { Badge } from '@mungini/ui-web';
import type { GrantRow } from '@/types/team/team';

type Props = {
  rows: GrantRow[];
  emptyLabel: string;
};

export default function TeamMemberGrants({ rows, emptyLabel }: Props) {
  if (rows.length === 0) return <p className="mt-1 text-label text-muted-foreground">{emptyLabel}</p>;
  return (
    <div className="mt-1 flex flex-col gap-1">
      {rows.map((row) => (
        <div key={row.propertyId} className="flex min-w-0 flex-wrap items-center gap-1">
          <span className="max-w-full truncate text-label text-muted-foreground">{row.propertyName}</span>
          {row.permissions.map((permission) => (
            <Badge key={permission.name} variant="outline">
              {permission.label}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  );
}
