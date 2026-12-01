'use client';

import { BadgeCheck, Bell, BellRing, Building2, UserRound } from 'lucide-react';
import { textTones } from '@mungini/theme/tones';
import { Avatar, Button, Num, cn } from '@mungini/ui-web';
import SellerContact from '@/components/sellers/SellerContact';
import { useSellerFollow } from '@/hooks/sellers/useSellerFollow';

type Props = {
  ownerId: string;
  name: string;
  kind: string;
  kindLabel: string;
  verified: boolean;
  verifiedLabel: string;
  since: string;
  sinceLabel: string;
  liveOffers: number;
  liveLabel: string;
  followers: number;
  followersLabel: string;
  contactMask: string | null | undefined;
  logoUrl?: string | null;
};

export default function SellerHeader(props: Props) {
  const follow = useSellerFollow(props.ownerId, props.followers);
  const Icon = props.kind === 'BUSINESS' ? Building2 : UserRound;

  return (
    <header className="flex flex-col gap-4 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3 md:gap-4">
        {props.logoUrl ? (
          <Avatar name={props.name} src={props.logoUrl} className="size-14 md:size-16" />
        ) : (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-foreground md:size-16">
            <Icon className="size-6 md:size-7" aria-hidden="true" />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="truncate text-title font-bold md:text-[24px]">{props.name}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-label text-muted-foreground md:text-body">
            <span>{props.kindLabel}</span>
            {props.verified ? (
              <span className={cn('flex items-center gap-1 font-medium', textTones.positive)}>
                <BadgeCheck className="size-4" aria-hidden="true" />
                {props.verifiedLabel}
              </span>
            ) : null}
            {props.since ? <span>{props.sinceLabel} {props.since}</span> : null}
          </p>
          <p className="flex flex-wrap gap-x-4 text-label text-muted-foreground md:text-body">
            <span>
              <span className={cn('font-semibold tabular-nums', textTones.count)}><Num value={props.liveOffers} /></span> {props.liveLabel}
            </span>
            <span>
              <span className={cn('font-semibold tabular-nums', textTones.count)}><Num value={follow.followers} /></span> {props.followersLabel}
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:items-end">
        <Button
          variant={follow.following ? 'outline' : 'primary'}
          className="w-full sm:w-auto"
          loading={follow.busy}
          aria-pressed={follow.following}
          icon={follow.following ? <BellRing /> : <Bell />}
          onClick={follow.toggle}
        >
          {follow.following ? follow.labels.following : follow.labels.follow}
        </Button>
        <SellerContact ownerId={props.ownerId} mask={props.contactMask} name={props.name} />
      </div>
    </header>
  );
}
