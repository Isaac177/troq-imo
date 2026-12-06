import { AttributeField, AttributeFieldFrame, CatalogCopyProvider, Input, MoneyCurrencyContext, PriceModelField, SearchableSelect, Select, Textarea } from '@mungini/ui-web';
import type { ListingFormView } from '@/hooks/posts/useListingForm';
import ListingPrivacyFields from '@/components/posts/ListingPrivacyFields';
import { useListingFormFields } from '@/hooks/posts/useListingFormFields';

type Props = { view: ListingFormView; disabled?: boolean; lockCategory?: boolean };

export default function ListingFormFields({ view, disabled, lockCategory }: Props) {
  const fields = useListingFormFields(view);
  const t = fields.t;
  const hasCategory = view.categoryId !== '';
  return (
    <CatalogCopyProvider copy={fields.copy}>
      <div className="flex flex-col gap-4">
        <AttributeFieldFrame label={t('steps.category')} required>
          <SearchableSelect
            options={fields.categoryOptions}
            selectedLabel={fields.categoryLabel}
            value={view.categoryId}
            onValueChange={view.selectCategory}
            placeholder={fields.copy.choose}
            searchPlaceholder={fields.copy.search}
            emptyLabel={fields.copy.noOptions}
            ariaLabel={t('steps.category')}
            disabled={disabled || lockCategory}
          />
        </AttributeFieldFrame>
        {hasCategory && view.catalog.loading ? <p role="status" className="text-label text-muted-foreground">{t('schemaLoading')}</p> : null}
        {hasCategory && view.catalog.error ? (
          <p role="alert" className="text-label text-destructive">{t('schemaError')}</p>
        ) : null}
        {!hasCategory ? <p className="text-label text-muted-foreground">{t('chooseCategoryFirst')}</p> : null}
        {hasCategory && view.catalog.schema ? (
          <div className="flex animate-fade-in flex-col gap-4">
            <AttributeFieldFrame label={t('fields.listingType')} required>
              <Select options={fields.typeOptions} value={view.listingType} onValueChange={view.setListingType} placeholder={fields.copy.choose} ariaLabel={t('fields.listingType')} disabled={disabled} />
            </AttributeFieldFrame>
            <AttributeFieldFrame label={t('fields.title')} required>
              <Input value={view.title} onChange={(event) => view.setTitle(event.target.value)} aria-label={t('fields.title')} disabled={disabled} maxLength={120} />
            </AttributeFieldFrame>
            <AttributeFieldFrame label={t('fields.description')}>
              <Textarea rows={6} value={view.description} onChange={(event) => view.setDescription(event.target.value)} aria-label={t('fields.description')} disabled={disabled} />
            </AttributeFieldFrame>
            <PriceModelField view={view.price} unitOptions={fields.unitOptions} errors={fields.priceErrors} disabled={disabled} />
            <AttributeFieldFrame label={t('fields.region')}>
              <SearchableSelect
                options={fields.regionOptions}
                value={view.regionId}
                onValueChange={view.setRegionId}
                placeholder={fields.copy.choose}
                searchPlaceholder={fields.copy.search}
                emptyLabel={fields.copy.noOptions}
                ariaLabel={t('fields.region')}
                disabled={disabled}
              />
            </AttributeFieldFrame>
            <ListingPrivacyFields view={view} disabled={disabled} />
            <MoneyCurrencyContext.Provider value={view.price.form.currency}>
              {fields.sections.map((section) => (
                <section key={section.key} className="flex flex-col gap-3">
                  <h3 className="text-body font-semibold">{section.label}</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {section.fields.map((field) => (
                      <AttributeField key={field.definition.key} {...field} disabled={disabled} />
                    ))}
                  </div>
                </section>
              ))}
            </MoneyCurrencyContext.Provider>
          </div>
        ) : null}
      </div>
    </CatalogCopyProvider>
  );
}
