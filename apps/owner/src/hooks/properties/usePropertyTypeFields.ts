import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { ListingContent } from '@/services/properties/properties.api';

type Field = 'area' | 'plotArea' | 'bedrooms' | 'bathrooms' | 'rooms';
type Values = Record<Field, string>;

const fields: Field[] = ['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms'];
const empty: Values = { area: '', plotArea: '', bedrooms: '', bathrooms: '', rooms: '' };
const documentCodes = ['TITLE_DEED', 'LEASE', 'TAX_CERTIFICATE'];
const asText = (value: number | null | undefined) => value == null ? '' : String(value);
const asNumber = (value: string) => value.trim() ? Number(value) : null;

export const usePropertyTypeFields = (requireType = true) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('ownerPosts');
  const { t: create } = useTranslation('ownerPropertyCreate');
  const [catalog, setCatalog] = useState<ProductSummary['propertyTypes']>([]);
  const [catalogError, setCatalogError] = useState(false);
  const [propertyType, setPropertyType] = useState('');
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [values, setValues] = useState<Values>(empty);

  useEffect(() => {
    let active = true;
    void getProduct(client).then((product) => {
      if (!active) return;
      setCatalog(product?.propertyTypes ?? []);
      setCatalogError(!product);
    }).catch(() => { if (active) setCatalogError(true); });
    return () => { active = false; };
  }, [client]);

  const selected = catalog.find((item) => item.code === propertyType);
  const reset = (content?: ListingContent) => {
    setPropertyType(content?.propertyType ?? '');
    setDocumentType(content?.documentType ?? null);
    setValues(content ? {
      area: asText(content.areaSqm), plotArea: asText(content.plotAreaSqm), bedrooms: asText(content.bedrooms),
      bathrooms: asText(content.bathrooms), rooms: asText(content.rooms),
    } : empty);
  };
  const chooseType = (value: string) => {
    setPropertyType(value);
  };
  const validField = (field: Field) => {
    const text = values[field].trim();
    if (!text) return !selected?.requiredFields.includes(field);
    const value = Number(text);
    const isCount = field === 'bedrooms' || field === 'bathrooms' || field === 'rooms';
    const maximum = field === 'plotArea' ? 5_000_000 : isCount ? 200 : 500_000;
    return Number.isFinite(value) && value >= 0 && value <= maximum && (!isCount || Number.isInteger(value));
  };
  const incompatible = Boolean(selected && (fields.some((field) => !selected.fields.includes(field) && values[field].trim()) || (documentType && !selected.fields.includes('documentType'))));
  const clearIncompatible = () => {
    if (!selected) return;
    setValues((current) => Object.fromEntries(fields.map((field) => [field, selected.fields.includes(field) ? current[field] : ''])) as Values);
    if (!selected.fields.includes('documentType')) setDocumentType(null);
  };
  const missingDocument = Boolean(selected?.requiredFields.includes('documentType') && !documentType);
  const ready = !propertyType && !requireType ? true : Boolean(selected && !missingDocument && !incompatible && fields.filter((field) => selected.fields.includes(field)).every(validField));
  const body = {
    propertyType: propertyType || null,
    areaSqm: asNumber(values.area), plotAreaSqm: asNumber(values.plotArea),
    bedrooms: asNumber(values.bedrooms), bathrooms: asNumber(values.bathrooms), rooms: asNumber(values.rooms), documentType,
  };

  return {
    propertyType, chooseType, reset, documentType, chooseDocument: (value: string) => setDocumentType(value || null),
    showDocument: Boolean(selected?.fields.includes('documentType')), documentRequired: Boolean(selected?.requiredFields.includes('documentType')),
    documentOptions: documentCodes.map((code) => ({ value: code, label: create(`documents.${code}` as never) })),
    propertyTypeRequired: Boolean(!propertyType && requireType),
    body, ready, catalogError, missingDocument, incompatible, clearIncompatible,
    errorFor: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const message = t(key as never);
      return message === key ? '' : message;
    },
    options: catalog.map((item) => ({ value: item.code, label: i18n.language.startsWith('fr') ? item.nameFr || item.nameEn : item.nameEn || item.nameFr })),
    fields: fields.filter((field) => selected?.fields.includes(field)).map((field) => ({
      key: field, label: t(field), value: values[field], invalid: Boolean(values[field].trim() && !validField(field)), required: selected?.requiredFields.includes(field) ?? false,
      inputMode: field === 'area' || field === 'plotArea' ? 'decimal' as const : 'numeric' as const,
      onChange: (value: string) => setValues((current) => ({ ...current, [field]: value })),
    })),
    labels: { documentType: create('documentType'), selectDocument: create('selectDocument'), propertyType: t('propertyType'), selectType: t('selectPropertyType'), catalogError: t('propertyTypesUnavailable'), documentRequired: t('documentTypeRequired'), incompatible: t('propertyTypeIncompatible'), clearIncompatible: t('clearIncompatiblePropertyFields'), invalidNumber: t('invalidPropertyNumber'), nameEn: t('propertyNameEn'), nameFr: t('propertyNameFr') },
  };
};

export type PropertyTypeFieldsView = ReturnType<typeof usePropertyTypeFields>;
