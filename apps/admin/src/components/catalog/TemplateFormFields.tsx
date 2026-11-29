import { AmountInput, Input, Select, Textarea } from '@mungini/ui-web';
import type { AdminTemplateEditorView } from '@/hooks/catalog/useAdminTemplateEditor';

type Props = { view: AdminTemplateEditorView };

export default function TemplateFormFields({ view }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {view.labels.owner}
        <Select
          options={view.ownerOptions}
          value={view.ownerId}
          onValueChange={view.setOwnerId}
          placeholder={view.labels.ownerPlaceholder}
          ariaLabel={view.labels.owner}
          disabled={view.ownerLocked}
        />
        {view.ownerOptions.length === 0 ? <span className="text-micro text-muted-foreground">{view.labels.ownerEmpty}</span> : null}
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.nameEn}
          <Input value={view.nameEn} onChange={(event) => view.setNameEn(event.target.value)} maxLength={200} aria-label={view.labels.nameEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.nameFr}
          <Input value={view.nameFr} onChange={(event) => view.setNameFr(event.target.value)} maxLength={200} aria-label={view.labels.nameFr} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.descriptionEn}
          <Textarea value={view.descriptionEn} onChange={(event) => view.setDescriptionEn(event.target.value)} aria-label={view.labels.descriptionEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.descriptionFr}
          <Textarea value={view.descriptionFr} onChange={(event) => view.setDescriptionFr(event.target.value)} aria-label={view.labels.descriptionFr} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.category}
          <Select options={view.categoryOptions} value={view.categoryCode} onValueChange={view.setCategoryCode} placeholder={view.labels.categoryPlaceholder} ariaLabel={view.labels.category} />
          {view.categoryOptions.length === 0 ? <span className="text-micro text-muted-foreground">{view.labels.categoryEmpty}</span> : null}
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.model}
          <Select options={view.modelOptions} value={view.inventoryModel} onValueChange={view.setInventoryModel} ariaLabel={view.labels.model} />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.maxAdults}
          <Input inputMode="numeric" value={view.maxAdults} onChange={(event) => view.setMaxAdults(event.target.value)} aria-label={view.labels.maxAdults} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.maxChildren}
          <Input inputMode="numeric" value={view.maxChildren} onChange={(event) => view.setMaxChildren(event.target.value)} aria-label={view.labels.maxChildren} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.bedrooms}
          <Input inputMode="numeric" value={view.bedrooms} onChange={(event) => view.setBedrooms(event.target.value)} aria-label={view.labels.bedrooms} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.beds}
          <Input inputMode="numeric" value={view.beds} onChange={(event) => view.setBeds(event.target.value)} aria-label={view.labels.beds} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.bathrooms}
          <Input inputMode="numeric" value={view.bathrooms} onChange={(event) => view.setBathrooms(event.target.value)} aria-label={view.labels.bathrooms} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.amount}
          <AmountInput value={view.baseNightlyAmount} onValueChange={view.setBaseNightlyAmount} fractionDigits={2} ariaLabel={view.labels.amount} />
          <span className="text-micro text-muted-foreground">{view.labels.amountHint}</span>
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.status}
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={view.labels.status} />
        </label>
      </div>
    </div>
  );
}
