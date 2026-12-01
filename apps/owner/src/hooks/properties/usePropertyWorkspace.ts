import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { listAmenities, propertyLifecycle } from '@/services/properties/properties.api';
import type { PropertyView } from '@/services/properties/properties.api';
import { useProduct } from '@/hooks/layout/useProduct';

export const usePropertyWorkspace = () => {
  const { propertyId = '' } = useParams();
  const { t, i18n } = useTranslation('owner');
  const { t: common } = useTranslation('common');
  const { t: posts } = useTranslation('ownerPosts');
  const { t: assistant } = useTranslation('ownerAssistant');
  const translate = t as unknown as (key: string) => string;
  const postsText = posts as unknown as (key: string) => string;
  const { client, city } = useSession();
  const { stays } = useProduct();
  const [item, setItem] = useState<PropertyView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [action, setAction] = useState<'PUBLISH' | 'PAUSE' | 'ARCHIVE' | null>(null);
  const [busy, setBusy] = useState(false);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [catalog, setCatalog] = useState<Record<string, { name: string; icon: string }>>({});

  const refresh = useCallback(async () => {
    if (!propertyId) return;
    const result = await getProperty(client, propertyId);
    if (result.error || !result.data) {
      setError(translate('error'));
      setItem(null);
      return;
    }
    setItem(result.data);
    setError('');
  }, [client, propertyId, translate]);

  useEffect(() => {
    let active = true;
    void listAmenities(client, i18n.language).then((result) => {
      if (active) setCatalog(Object.fromEntries((result.data ?? []).map((item) => [item.code, { name: item.name, icon: item.icon }])));
    }).catch(() => undefined);
    setItem(null);
    setLoading(true);
    setError('');
    void getProperty(client, propertyId).then((result) => {
      if (!active) return;
      setItem(result.data);
      setError(result.error || !result.data ? translate('error') : '');
    }).catch(() => {
      if (active) setError(translate('error'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, propertyId, city, translate, i18n.language]);

  const openLifecycle = (next: 'PUBLISH' | 'PAUSE' | 'ARCHIVE') => {
    setAction(next);
    setError('');
    setBlockers([]);
  };

  const submitLifecycle = async () => {
    if (!item || !action) return;
    setBusy(true);
    try {
      const result = await propertyLifecycle(client, item.id, action, item.version);
      if (result.error || !result.data) {
        setError(result.error === 'AGREEMENT_REQUIRED' ? translate('agreementRequired') : translate('error'));
        setBlockers(result.blockers);
      } else {
        setItem(result.data);
      }
    } catch {
      setError(translate('error'));
    } finally {
      setBusy(false);
      setAction(null);
    }
  };

  const name = item ? (i18n.language.startsWith('fr') ? item.nameFr || item.nameEn : item.nameEn || item.nameFr) : '';
  const title = action === 'PUBLISH' ? translate('confirmPublishTitle') : action === 'PAUSE' ? translate('confirmPauseTitle') : translate('confirmArchiveTitle');
  const body = action === 'PUBLISH' ? translate('confirmPublishBody') : action === 'PAUSE' ? translate('confirmPauseBody') : translate('confirmArchiveBody');
  const confirm = action === 'PUBLISH' ? translate('publish') : action === 'PAUSE' ? translate('pause') : translate('archive');

  const extras = item as (typeof item & { furnishedState?: string | null; parkingSpaces?: number | null; floorNumber?: number | null; totalFloors?: number | null; yearBuilt?: number | null; buildingCondition?: string | null; waterSupply?: string | null; electricitySupply?: string | null; hasGuard?: boolean | null; hasFence?: boolean | null; hasCamera?: boolean | null; fencedPlot?: boolean | null; roadAccess?: string | null; distanceToMainRoadM?: number | null; availableFrom?: string | null; depositMonths?: number | null; minimumLeaseMonths?: number | null; completeness?: { percentage: number; missing: { key: string; section: string }[] } }) | null;
  const codes = Array.isArray(item?.amenities) ? item.amenities as string[] : [];
  const factRows = extras ? [
    ['propertyType', extras.propertyType], ['area', extras.areaSqm], ['plotArea', extras.plotAreaSqm], ['bedrooms', extras.bedrooms],
    ['bathrooms', extras.bathrooms], ['rooms', extras.rooms], ['furnished', extras.furnishedState], ['parking', extras.parkingSpaces],
    ['floor', extras.floorNumber], ['totalFloors', extras.totalFloors], ['yearBuilt', extras.yearBuilt], ['condition', extras.buildingCondition],
    ['water', extras.waterSupply], ['electricity', extras.electricitySupply], ['guard', extras.hasGuard], ['fence', extras.hasFence],
    ['camera', extras.hasCamera], ['fencedPlot', extras.fencedPlot], ['roadAccess', extras.roadAccess], ['distanceToMainRoad', extras.distanceToMainRoadM],
    ['availableFrom', extras.availableFrom ? extras.availableFrom.split('-').reverse().join('/') : null], ['depositMonths', extras.depositMonths], ['minLeaseMonths', extras.minimumLeaseMonths],
  ].filter(([, value]) => value !== null && value !== undefined && value !== '') : [];
  return {
    propertyId, propertyHref: `/properties/${encodeURIComponent(propertyId)}`, mediaHref: `/properties/${encodeURIComponent(propertyId)}/media`, assistantHref: `/assistant?property=${encodeURIComponent(propertyId)}`, activityHref: `/properties/${encodeURIComponent(propertyId)}/activity`, editHref: `/properties/${encodeURIComponent(propertyId)}/edit`, item, name, loading, error, refresh, stays, action, setAction, busy, openLifecycle, submitLifecycle, title, body, confirm,
    canPublish: item?.status === 'APPROVED' || item?.status === 'PAUSED',
    canPause: item?.status === 'PUBLISHED',
    canArchive: Boolean(item && item.status !== 'ARCHIVED'),
    status: item ? translate(`propertyStatuses.${item.status}`) : '',
    content: item ? {
      descriptions: [{ label: postsText('descriptionEn'), value: item.descriptionEn }, { label: postsText('descriptionFr'), value: item.descriptionFr }],
      rules: [{ label: postsText('houseRulesEn'), value: item.houseRulesEn }, { label: postsText('houseRulesFr'), value: item.houseRulesFr }],
      policies: [
        { label: postsText('neighborhood'), value: item.neighborhood },
        { label: postsText('petsPolicy'), value: item.petsPolicy ? translate(`policies.${item.petsPolicy}`) : '' },
        { label: postsText('smokingPolicy'), value: item.smokingPolicy ? translate(`policies.${item.smokingPolicy}`) : '' },
        { label: postsText('latitude'), value: item.latitude !== null && item.latitude !== undefined ? String(item.latitude) : '' },
        { label: postsText('longitude'), value: item.longitude !== null && item.longitude !== undefined ? String(item.longitude) : '' },
      ],
    } : { descriptions: [], rules: [], policies: [] },
    amenities: codes.map((code) => ({ code, name: catalog[code]?.name ?? code.replace(/_/g, ' ').toLowerCase().replace(/^./, (letter) => letter.toUpperCase()), icon: catalog[code]?.icon ?? '' })), factRows,
    factValue: (key: string, value: unknown) => {
      if (typeof value === 'number') return null;
      if (typeof value === 'boolean') return value ? postsText('yes') : postsText('no');
      const text = String(value);
      const lookup = `${key}Options.${text}`;
      const translated = postsText(lookup);
      return translated === lookup ? text : translated;
    },
    factLabel: (key: string) => postsText(key), completeness: extras?.completeness ?? { percentage: 0, missing: [] },
    blockerLabels: blockers.map((code) => {
      const key = `blockerLabels.${code}`;
      const label = translate(key);
      return label === key ? code : label;
    }),
    labels: {
      properties: translate('propertiesTitle'), details: translate('propertyDetails'), status: translate('propertyStatus'), recordNumber: translate('recordNumber'),
      city: translate('propertyCity'), address: translate('propertyAddress'), photos: translate('propertyMedia'),
      unitTypes: translate('unitTypes'), units: translate('units'), publishedRevision: translate('publishedRevision'),
      openReservations: translate('openReservations'), pendingRequests: translate('pendingRequestCount'),
      guestContact: translate('guestContact'), blockers: translate('blockers'), publish: translate('publish'),
      pause: translate('pause'), archive: translate('archive'), close: translate('close'),
      edit: postsText('editProperty'), askAi: assistant('askAi'), activity: postsText('activity'), retry: common('retry'), back: common('back'), loading: common('loading'),
      completeness: postsText('completeness'), completenessMissing: postsText('completenessMissing'), amenities: postsText('amenities'), location: postsText('location'),
      neighborhood: postsText('neighborhood'), facts: postsText('previewFacts'),
      completenessSections: { facts: postsText('sectionFacts'), location: postsText('sectionLocation'), amenities: postsText('sectionAmenities'), descriptions: postsText('sectionDescriptions'), photos: postsText('sectionPhotos'), contact: postsText('sectionContact'), rules: postsText('sectionRules') },
      completenessItems: Object.fromEntries(['propertyType','areaOrPlot','documentType','neighborhood','addressLine','coordinates','amenities','descriptionEn','descriptionFr','photos','guestContactPhone','guestContactEmail','houseRules','petsPolicy','smokingPolicy'].map((key) => [key, postsText(key)])),
    },
  };
};
