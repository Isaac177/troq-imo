import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Pencil } from 'lucide-react';
import { Button, EmptyState, FadeIn, Input, Section, Select, Skeleton } from '@mungini/ui-web';
import { usePayoutAccount } from '@/hooks/settings/usePayoutAccount';

export const PayoutAccountSection = () => {
  const view = usePayoutAccount();

  return view.available ? (
    <Section
      title={view.labels.title}
      description={view.labels.hint}
      actions={view.loaded && view.account && !view.editing ? (
        <Button variant="outline" size="sm" collapseLabel icon={<Pencil />} onClick={view.startEdit}>
          {view.labels.edit}
        </Button>
      ) : null}
    >
      <div className="flex flex-col gap-3">
        {view.showOwnerSelector ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.owner}
            <Select options={view.owners} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.owner} disabled={view.saving} />
          </label>
        ) : null}

        {view.loading ? (
          <div className="space-y-2">
            <Skeleton shape="line" />
            <Skeleton shape="line" />
            <Skeleton shape="line" />
          </div>
        ) : null}

        {!view.loading && view.forbidden ? <p role="alert" className="text-label text-destructive">{view.labels.forbidden}</p> : null}

        {!view.loading && !view.forbidden && view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}

        {!view.loading && !view.forbidden && view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}

        {!view.loading && !view.forbidden && !view.error && view.loaded && !view.editing && view.account ? (
          <dl className="divide-y divide-border text-body">
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt className="text-muted-foreground">{view.labels.method}</dt>
              <dd className={textTones.identity}>{view.methodLabel}</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt className="text-muted-foreground">{view.labels.accountName}</dt>
              <dd className={cn(textTones.count, 'break-all font-medium')}>{view.account.accountName}</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt className="text-muted-foreground">{view.labels.accountNumber}</dt>
              <dd className={cn(textTones.count, 'break-all tabular-nums')}>{view.maskedNumber}</dd>
            </div>
            {view.account.method === 'MOBILE_MONEY' && view.account.provider ? (
              <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                <dt className="text-muted-foreground">{view.labels.provider}</dt>
                <dd className={textTones.identity}>{view.account.provider}</dd>
              </div>
            ) : null}
            {view.account.method === 'BANK_TRANSFER' && view.account.branch ? (
              <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                <dt className="text-muted-foreground">{view.labels.branch}</dt>
                <dd className={textTones.identity}>{view.account.branch}</dd>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt className="text-muted-foreground">{view.labels.lastUpdated}</dt>
              <dd className="tabular-nums text-muted-foreground">{view.updatedText}</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt className="text-muted-foreground">{view.labels.version}</dt>
              <dd className={cn(textTones.count, 'tabular-nums')}><Num value={view.account.version} /></dd>
            </div>
          </dl>
        ) : null}

        {!view.loading && !view.forbidden && !view.error && view.loaded && !view.editing && !view.account ? (
          <EmptyState
            title={view.labels.empty}
            description={view.labels.emptyHint}
            action={<Button size="sm" onClick={view.startEdit}>{view.labels.add}</Button>}
          />
        ) : null}

        {!view.loading && !view.forbidden && !view.error && view.editing ? (
          <FadeIn swapKey="payout-editor">
            <form noValidate onSubmit={view.submit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {view.labels.method}
                <Select options={view.methodOptions} value={view.method} onValueChange={view.setMethod} ariaLabel={view.labels.method} disabled={view.saving} />
              </label>
              <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="payout-account-name">
                {view.labels.accountName}
                <Input id="payout-account-name" autoComplete="name" value={view.accountName} onChange={(event) => view.setAccountName(event.target.value)} disabled={view.saving} />
              </label>
              <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="payout-account-number">
                {view.labels.accountNumber}
                <Input id="payout-account-number" value={view.accountNumber} onChange={(event) => view.setAccountNumber(event.target.value)} disabled={view.saving} />
              </label>
              {view.method === 'MOBILE_MONEY' ? (
                <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="payout-provider">
                  {view.labels.provider}
                  <Input id="payout-provider" value={view.provider} onChange={(event) => view.setProvider(event.target.value)} disabled={view.saving} />
                  <span className="text-label text-muted-foreground">{view.labels.providerHint}</span>
                </label>
              ) : (
                <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="payout-branch">
                  {view.labels.branch}
                  <Input id="payout-branch" value={view.branch} onChange={(event) => view.setBranch(event.target.value)} disabled={view.saving} />
                </label>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" onClick={view.cancelEdit} disabled={view.saving}>{view.labels.cancel}</Button>
                <Button type="submit" size="sm" loading={view.saving} disabled={!view.canSave}>{view.labels.save}</Button>
              </div>
            </form>
          </FadeIn>
        ) : null}
      </div>
    </Section>
  ) : null;
};
