import { View } from 'react-native';
import { AttributeField, Button, MoneyCurrencyContext, FieldFrame, PickerField, PriceModelField, SegmentedControl, Text, TextField } from '@mungini/ui-native';
import CategoryPicker from '@/components/host/editor/CategoryPicker';
import DescriptionField from '@/components/host/editor/DescriptionField';
import ToggleRow from '@/components/host/editor/ToggleRow';
import type { PostEditorView } from '@/hooks/host/usePostEditor';

export default function ListingDetailsStep({ view }: { view: PostEditorView }) {
  const { form, fields, t } = view;
  const disabled = !view.editable;
  const hasCategory = form.categoryId !== '';

  return (
    <View className="gap-4 px-4">
      <CategoryPicker
        label={fields.t('steps.category')}
        placeholder={fields.copy.choose}
        selectedLabel={fields.categoryLabel}
        tree={form.tree.tree}
        backLabel={t('editor.categoryBack')}
        closeLabel={view.close}
        onSelect={form.selectCategory}
        disabled={disabled}
      />
      {!hasCategory ? (
        <Text variant="label" color="muted">
          {fields.t('chooseCategoryFirst')}
        </Text>
      ) : null}
      {hasCategory && form.catalog.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {fields.t('schemaError')}
        </Text>
      ) : null}
      {hasCategory && form.catalog.schema ? (
        <View className="gap-4">
          <FieldFrame label={fields.t('fields.listingType')} required>
            <PickerField options={fields.typeOptions} value={form.listingType} onChange={form.setListingType} placeholder={fields.copy.choose} accessibilityLabel={fields.t('fields.listingType')} disabled={disabled} />
          </FieldFrame>
          {fields.languageOptions.length > 1 ? <SegmentedControl items={fields.languageOptions} value={form.sourceLocale} onChange={form.setSourceLocale} label={t('editor.textLanguage')} /> : null}
          <TextField label={fields.t('fields.title')} value={form.title} onChangeText={form.setTitle} maxLength={120} editable={!disabled} />
          <DescriptionField label={fields.t('fields.description')} value={form.description} onChange={form.setDescription} disabled={disabled} />
          <PriceModelField view={form.price} unitOptions={fields.unitOptions} errors={fields.priceErrors} disabled={disabled} />
          <FieldFrame label={fields.t('fields.region')}>
            <PickerField options={fields.regionOptions} value={form.regionId} onChange={form.setRegionId} placeholder={fields.copy.choose} accessibilityLabel={fields.t('fields.region')} disabled={disabled} />
          </FieldFrame>
          <View className="gap-3">
            <ToggleRow label={fields.t('privacy.hideAddress')} hint={fields.t('privacy.hideAddressHint')} value={form.hideAddress} onChange={form.setHideAddress} disabled={disabled} />
            <ToggleRow label={fields.t('privacy.hidePhone')} hint={fields.t('privacy.hidePhoneHint')} value={form.hidePhone} onChange={form.setHidePhone} disabled={disabled} />
          </View>
          <MoneyCurrencyContext.Provider value={form.price.form.currency}>
            {fields.sections.map((section) => (
              <View key={section.key} className="gap-3">
                <Text variant="bodySemibold">{section.label}</Text>
                {section.fields.map((field) => (
                  <AttributeField key={field.definition.key} {...field} disabled={disabled} />
                ))}
              </View>
            ))}
          </MoneyCurrencyContext.Provider>
        </View>
      ) : null}
      {view.error ? (
        <Text variant="body" color="destructive" accessibilityRole="alert">
          {view.error}
        </Text>
      ) : null}
      {view.notice ? (
        <Text variant="body" color="primary">
          {view.notice}
        </Text>
      ) : null}
      {view.revision.revision ? <Button label={t('detail.cancelRevision')} variant="outline" disabled={view.busy} onPress={view.cancelRevision} fullWidth /> : null}
      {disabled ? null : <Button label={view.busy ? t('editor.saving') : t('editor.saveContinue')} loading={view.busy} disabled={view.busy || !hasCategory} onPress={() => void view.save()} fullWidth />}
    </View>
  );
}
