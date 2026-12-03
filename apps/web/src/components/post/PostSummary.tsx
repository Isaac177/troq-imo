import { BadgeCheck, MapPin } from 'lucide-react';
import { textTones } from '@mungini/theme/tones';
import { cn, RecordNumber } from '@mungini/ui-web';

type Props = { kind: string; title: string; price: string; place: string; posted: string; postedLabel: string; expires: string; expiresLabel: string; verified: boolean; verifiedLabel: string; recordNumber: string; recordNumberLabel: string };

export default function PostSummary({ kind, title, price, place, posted, postedLabel, expires, expiresLabel, verified, verifiedLabel, recordNumber, recordNumberLabel }: Props) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-accent px-2 py-0.5 text-label font-medium">{kind}</span>
        {verified ? (
          <span className={cn('flex items-center gap-1 text-label font-medium', textTones.positive)}>
            <BadgeCheck className="size-4" aria-hidden="true" />
            {verifiedLabel}
          </span>
        ) : null}
      </div>
      <h1 className="text-[18px] font-bold leading-snug md:text-[22px]">{title}</h1>
      <p className={cn(textTones.price, 'text-[18px] font-bold tabular-nums md:text-[22px]')}>{price}</p>
      {place ? (
        <p className="flex items-start gap-1.5 text-body text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {place}
        </p>
      ) : null}
      {posted ? <p className="text-label tabular-nums text-muted-foreground">{postedLabel} {posted}</p> : null}
      {expires ? <p className="text-label tabular-nums text-muted-foreground">{expiresLabel} {expires}</p> : null}
      <div className="flex flex-wrap items-center gap-2 text-label text-muted-foreground">
        <span>{recordNumberLabel}</span>
        <RecordNumber value={recordNumber} />
      </div>
    </header>
  );
}
