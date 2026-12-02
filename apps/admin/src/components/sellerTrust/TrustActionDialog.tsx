import { Button, Dialog, Input, SearchableSelect, Select, Textarea } from '@mungini/ui-web';
import { useStrikeReasons } from '@/hooks/sellerTrust/useStrikeReasons';
import type { AdminSellerTrustView } from '@/hooks/sellerTrust/useAdminSellerTrust';
import { LIMIT_DAYS_MAX, NOTE_MAX, TRUST_LEVELS } from '@/types/sellerTrust/sellerTrust';

type Props = { view: AdminSellerTrustView };

export default function TrustActionDialog({ view }: Props) {
  const { actions, translate } = view;
  const draft = actions.draft;
  const reasons = useStrikeReasons(view.french, actions.action === 'strike');
  const levelOptions = TRUST_LEVELS.map((value) => ({ value, label: translate(`levels.${value}`) }));
  return (
    <Dialog
      open={actions.action !== null}
      onOpenChange={(open) => (open ? undefined : actions.close())}
      title={actions.action ? translate(`form.${actions.action}Title`) : ''}
      description={actions.action ? translate(`form.${actions.action}Description`) : ''}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={actions.saving} onClick={actions.close}>{translate('form.cancel')}</Button>
          <Button loading={actions.saving} onClick={() => void actions.submit()}>{translate('form.save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {actions.error ? <p role="alert" className="text-label text-destructive">{actions.error}</p> : null}
        {actions.action === 'level' ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {translate('columns.level')}
            <Select options={levelOptions} value={draft.level} onValueChange={(value) => actions.patch({ level: value })} ariaLabel={translate('columns.level')} />
          </label>
        ) : null}
        {actions.action === 'strike' ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {translate('form.reason')}
            <SearchableSelect
              options={reasons.options}
              value={draft.reasonCode}
              onValueChange={(value) => actions.patch({ reasonCode: value, reasonLabel: reasons.options.find((option) => option.value === value)?.label ?? '' })}
              placeholder={translate('form.reasonPlaceholder')}
              searchPlaceholder={translate('form.reasonSearch')}
              emptyLabel={translate('form.reasonEmpty')}
              search={reasons.search}
              onSearchChange={reasons.setSearch}
              loading={reasons.loading}
              selectedLabel={draft.reasonLabel}
              ariaLabel={translate('form.reason')}
            />
          </label>
        ) : null}
        {actions.action === 'limit' ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {translate('form.days')}
            <Input type="number" min={1} max={LIMIT_DAYS_MAX} value={draft.days} onChange={(event) => actions.patch({ days: event.target.value })} aria-label={translate('form.days')} />
            <span className="text-label">{translate('form.daysHelp', { max: LIMIT_DAYS_MAX })}</span>
          </label>
        ) : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {translate('form.note')}
          <Textarea value={draft.note} onChange={(event) => actions.patch({ note: event.target.value })} maxLength={NOTE_MAX} rows={3} aria-label={translate('form.note')} />
        </label>
      </div>
    </Dialog>
  );
}
