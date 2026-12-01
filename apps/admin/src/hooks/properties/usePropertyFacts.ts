import { useTranslation } from '@mungini/i18n';
import { formatCdf, formatDateTime } from '@mungini/utils';
import type { AdminPropertyDetail } from '@/types/properties/properties';

type Fact = { key: string; label: string; value: string | number };

const pretty = (code: string) => code.replace(/_/g, ' ').toLowerCase().replace(/^./, (letter) => letter.toUpperCase());

export const usePropertyFacts = (detail: AdminPropertyDetail | null) => {
  const { t, i18n } = useTranslation('adminProperties');
  const translate = t as unknown as (key: string) => string;
  const lookup = (group: string, code: string) => {
    const key = `options.${group}.${code}`;
    const text = translate(key);
    return text === key ? pretty(code) : text;
  };
  const flag = (value: boolean) => translate(value ? 'options.yes' : 'options.no');
  const date = (value: string | null | undefined) => (value ? formatDateTime(value, detail?.timezone ?? 'UTC') : '');
  const day = (value: string | null | undefined) => (value ? value.split('-').reverse().join('/') : '');
  const rows: [string, string | number | boolean | null | undefined, string?][] = detail ? [
    ['propertyType', detail.propertyType ? lookup('type', detail.propertyType) : '', undefined],
    ['verification', detail.verificationStatus ? lookup('verification', detail.verificationStatus) : ''],
    ['fromAmount', detail.fromAmount ? formatCdf(detail.fromAmount, i18n.language, 0) : ''],
    ['area', detail.areaSqm], ['plotArea', detail.plotAreaSqm], ['bedrooms', detail.bedrooms], ['bathrooms', detail.bathrooms], ['rooms', detail.rooms],
    ['furnished', detail.furnishedState ? lookup('furnished', detail.furnishedState) : ''],
    ['parking', detail.parkingSpaces], ['floor', detail.floorNumber], ['totalFloors', detail.totalFloors], ['yearBuilt', detail.yearBuilt],
    ['condition', detail.buildingCondition ? lookup('condition', detail.buildingCondition) : ''],
    ['water', detail.waterSupply ? lookup('water', detail.waterSupply) : ''],
    ['electricity', detail.electricitySupply ? lookup('electricity', detail.electricitySupply) : ''],
    ['guard', detail.hasGuard === null || detail.hasGuard === undefined ? '' : flag(detail.hasGuard)],
    ['fence', detail.hasFence === null || detail.hasFence === undefined ? '' : flag(detail.hasFence)],
    ['camera', detail.hasCamera === null || detail.hasCamera === undefined ? '' : flag(detail.hasCamera)],
    ['fencedPlot', detail.fencedPlot === null || detail.fencedPlot === undefined ? '' : flag(detail.fencedPlot)],
    ['roadAccess', detail.roadAccess ? lookup('road', detail.roadAccess) : ''],
    ['distanceToMainRoad', detail.distanceToMainRoadM],
    ['availableFrom', day(detail.availableFrom)],
    ['depositMonths', detail.depositMonths], ['minLeaseMonths', detail.minimumLeaseMonths],
    ['latitude', detail.latitude === null || detail.latitude === undefined ? '' : String(detail.latitude)],
    ['longitude', detail.longitude === null || detail.longitude === undefined ? '' : String(detail.longitude)],
    ['timezone', detail.timezone],
    ['createdAt', date(detail.createdAt)], ['updatedAt', date(detail.updatedAt)],
  ] : [];
  const facts: Fact[] = rows
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => ({ key, label: translate(`facts.${key}`), value: value as string | number }));
  const missing = (detail?.completeness?.missing ?? []).map((issue) => {
    const key = `completenessItems.${issue.key}`;
    const text = translate(key);
    return text === key ? pretty(issue.key) : text;
  });
  return { facts, completeness: detail?.completeness?.percentage ?? null, missing, labels: { title: translate('completeness'), missing: translate('completenessMissing'), facts: translate('factsTitle') } };
};

export type PropertyFactsView = ReturnType<typeof usePropertyFacts>;
