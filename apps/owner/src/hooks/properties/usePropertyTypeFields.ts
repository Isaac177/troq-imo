import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getProduct } from '@/services/product/product.api';
import { listDocumentTypes, type DocumentType } from '@/services/properties/properties.api';
import type { ProductSummary } from '@/types/product/product';

type Control = 'number' | 'select' | 'switch' | 'date';
type FactContent = { propertyType?: string | null; areaSqm?: number | null; plotAreaSqm?: number | null; bedrooms?: number | null; bathrooms?: number | null; rooms?: number | null; documentType?: string | null; furnishedState?: string | null; parkingSpaces?: number | null; floorNumber?: number | null; totalFloors?: number | null; yearBuilt?: number | null; buildingCondition?: string | null; waterSupply?: string | null; electricitySupply?: string | null; hasGuard?: boolean | null; hasFence?: boolean | null; hasCamera?: boolean | null; fencedPlot?: boolean | null; roadAccess?: string | null; distanceToMainRoadM?: number | null; availableFrom?: string | null; depositMonths?: number | null; minimumLeaseMonths?: number | null };
type FieldConfig = { control: Control; options?: string[]; max?: number; integer?: boolean };
type Values = Record<string, string>;

const configs: Record<string, FieldConfig> = {
  area: { control: 'number', max: 500_000 },
  plotArea: { control: 'number', max: 5_000_000 },
  bedrooms: { control: 'number', max: 200, integer: true },
  bathrooms: { control: 'number', max: 200, integer: true },
  rooms: { control: 'number', max: 200, integer: true },
  parking: { control: 'number', max: 50, integer: true },
  floor: { control: 'number', max: 100, integer: true },
  totalFloors: { control: 'number', max: 100, integer: true },
  yearBuilt: { control: 'number', max: 2100, integer: true },
  distanceToMainRoad: { control: 'number', max: 100_000, integer: true },
  depositMonths: { control: 'number', max: 36, integer: true },
  minLeaseMonths: { control: 'number', max: 120, integer: true },
  furnished: { control: 'select', options: ['UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED'] },
  condition: { control: 'select', options: ['NEW', 'GOOD', 'TO_RENOVATE'] },
  water: { control: 'select', options: ['NONE', 'PUBLIC', 'BOREHOLE', 'TANKER', 'RIVER'] },
  electricity: { control: 'select', options: ['NONE', 'GRID', 'GENERATOR', 'SOLAR', 'MIXED'] },
  roadAccess: { control: 'select', options: ['PAVED', 'EARTH', 'TRACK', 'MAIN_ROAD'] },
  guard: { control: 'switch' },
  fence: { control: 'switch' },
  camera: { control: 'switch' },
  fencedPlot: { control: 'switch' },
  availableFrom: { control: 'date' },
};

const known = ['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType', ...Object.keys(configs)];
const empty: Values = Object.fromEntries(known.map((key) => [key, '']));
const asText = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));
const asNumber = (value: string | undefined) => (value?.trim() ? Number(value) : null);
const asBool = (value: string | undefined) => (value === 'true' ? true : value === 'false' ? false : null);

const fill = (content?: FactContent | null): Values => ({
  ...empty,
  area: asText(content?.areaSqm), plotArea: asText(content?.plotAreaSqm), bedrooms: asText(content?.bedrooms),
  bathrooms: asText(content?.bathrooms), rooms: asText(content?.rooms), documentType: content?.documentType ?? '',
  furnished: content?.furnishedState ?? '', parking: asText(content?.parkingSpaces), floor: asText(content?.floorNumber),
  totalFloors: asText(content?.totalFloors), yearBuilt: asText(content?.yearBuilt), condition: content?.buildingCondition ?? '',
  water: content?.waterSupply ?? '', electricity: content?.electricitySupply ?? '',
  guard: content?.hasGuard === null || content?.hasGuard === undefined ? '' : String(content.hasGuard),
  fence: content?.hasFence === null || content?.hasFence === undefined ? '' : String(content.hasFence),
  camera: content?.hasCamera === null || content?.hasCamera === undefined ? '' : String(content.hasCamera),
  fencedPlot: content?.fencedPlot === null || content?.fencedPlot === undefined ? '' : String(content.fencedPlot),
  roadAccess: content?.roadAccess ?? '', distanceToMainRoad: asText(content?.distanceToMainRoadM),
  availableFrom: content?.availableFrom ?? '', depositMonths: asText(content?.depositMonths),
  minLeaseMonths: asText(content?.minimumLeaseMonths),
});

export const usePropertyTypeFields = (requireType = true) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('ownerPosts');
  const { t: create } = useTranslation('ownerPropertyCreate');
  const [catalog, setCatalog] = useState<ProductSummary['propertyTypes']>([]);
  const [documents, setDocuments] = useState<DocumentType[]>([]);
  const [catalogError, setCatalogError] = useState(false);
  const [propertyType, setPropertyType] = useState('');
  const [values, setValues] = useState<Values>(empty);

  useEffect(() => {
    let active = true;
    void getProduct(client).then((product) => {
      if (!active) return;
      setCatalog(product?.propertyTypes ?? []);
      setCatalogError(!product);
    }).catch(() => { if (active) setCatalogError(true); });
    void listDocumentTypes(client).then((result) => { if (active) setDocuments(result.data ?? []); }).catch(() => undefined);
    return () => { active = false; };
  }, [client]);

  const selected = catalog.find((item) => item.code === propertyType);
  const reset = (content?: FactContent | null) => {
    setPropertyType(content?.propertyType ?? '');
    setValues(fill(content));
  };
  const valid = (key: string) => {
    if (key === 'documentType') return !selected?.requiredFields.includes(key) || Boolean(values[key]);
    const config = configs[key] ?? { control: 'number' as const };
    const text = values[key]?.trim() ?? '';
    if (!text) return !selected?.requiredFields.includes(key);
    if (config.control === 'switch') return text === 'true' || text === 'false';
    if (config.control === 'select') return Boolean(config.options?.includes(text));
    if (config.control === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(text);
    const number = Number(text);
    return Number.isFinite(number) && number >= (key === 'floor' ? -5 : 0) && number <= (config.max ?? 0) && (!config.integer || Number.isInteger(number));
  };
  const incompatible = Boolean(selected && known.some((key) => key !== 'documentType' && !selected.fields.includes(key) && values[key]?.trim()));
  const clearIncompatible = () => {
    if (!selected) return;
    setValues((current) => Object.fromEntries(known.map((key) => [key, selected.fields.includes(key) || key === 'documentType' ? current[key] : ''])) as Values);
  };
  const missingDocument = Boolean(selected?.requiredFields.includes('documentType') && !values.documentType);
  const ready = !propertyType && !requireType ? true : Boolean(selected && !missingDocument && !incompatible && known.filter((key) => key !== 'documentType').every(valid));
  const optionLabel = (key: string, value: string) => {
    const lookup = `${key}Options.${value}`;
    const text = t(lookup as never);
    return text === lookup ? value : text;
  };
  const fieldViews = (selected?.fields ?? []).filter((key) => known.includes(key)).map((key) => {
    const config = configs[key] ?? { control: 'number' as const };
    return {
      key, label: t(key as never), value: values[key] ?? '', invalid: Boolean(values[key]?.trim() && !valid(key)),
      required: selected?.requiredFields.includes(key) ?? false, control: config.control,
      inputMode: config.integer ? 'numeric' as const : 'decimal' as const,
      options: config.options?.map((value) => ({ value, label: optionLabel(key, value) })) ?? [],
      onChange: (value: string) => setValues((current) => ({ ...current, [key]: value })),
    };
  });
  const body = {
    propertyType: propertyType || null,
    areaSqm: asNumber(values.area), plotAreaSqm: asNumber(values.plotArea), bedrooms: asNumber(values.bedrooms),
    bathrooms: asNumber(values.bathrooms), rooms: asNumber(values.rooms), documentType: values.documentType || null,
    furnishedState: values.furnished || null, parkingSpaces: asNumber(values.parking), floorNumber: asNumber(values.floor),
    totalFloors: asNumber(values.totalFloors), yearBuilt: asNumber(values.yearBuilt), buildingCondition: values.condition || null,
    waterSupply: values.water || null, electricitySupply: values.electricity || null,
    hasGuard: asBool(values.guard), hasFence: asBool(values.fence), hasCamera: asBool(values.camera), fencedPlot: asBool(values.fencedPlot),
    roadAccess: values.roadAccess || null, distanceToMainRoadM: asNumber(values.distanceToMainRoad),
    availableFrom: values.availableFrom || null, depositMonths: asNumber(values.depositMonths),
    minimumLeaseMonths: asNumber(values.minLeaseMonths),
  };
  return {
    propertyType, chooseType: setPropertyType, reset,
    documentType: values.documentType || null, chooseDocument: (value: string) => setValues((current) => ({ ...current, documentType: value })),
    showDocument: Boolean(selected?.fields.includes('documentType')), documentRequired: Boolean(selected?.requiredFields.includes('documentType')),
    documentOptions: documents.map((item) => ({ value: item.code, label: i18n.language.startsWith('fr') ? item.nameFr || item.nameEn : item.nameEn || item.nameFr })),
    propertyTypeRequired: Boolean(!propertyType && requireType), body, ready, catalogError, missingDocument, incompatible, clearIncompatible,
    errorFor: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const message = t(key as never);
      return message === key ? '' : message;
    },
    options: catalog.map((item) => ({ value: item.code, icon: item.icon, image: item.imageUrl, label: i18n.language.startsWith('fr') ? item.nameFr || item.nameEn : item.nameEn || item.nameFr })),
    fields: fieldViews,
    labels: {
      documentType: create('documentType'), selectDocument: create('selectDocument'), propertyType: t('propertyType'),
      selectType: t('selectPropertyType'), search: t('searchPropertyType'), catalogError: t('propertyTypesUnavailable'), documentRequired: t('documentTypeRequired'),
      incompatible: t('propertyTypeIncompatible'), clearIncompatible: t('clearIncompatiblePropertyFields'),
      invalidNumber: t('invalidPropertyNumber'), nameEn: t('propertyNameEn'), nameFr: t('propertyNameFr'),
    },
  };
};

export type PropertyTypeFieldsView = ReturnType<typeof usePropertyTypeFields>;
