import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listRegions } from '@/services/home/home.api';
import type { AdvancedFilters, RegionOption, SellerBadge, SortKey } from '@/types/home/home';
import { digitsOnly, emptyAdvancedFilters, swapReversedPrices } from '@/utils/home/advancedFilters';

type Options = {
  open: boolean;
  applied: AdvancedFilters;
  onApply: (filters: AdvancedFilters) => void;
  onClose: () => void;
};

export const useFiltersSheet = ({ open, applied, onApply, onClose }: Options) => {
  const { client, city } = useSession();
  const { t, i18n } = useTranslation('guestFilters');
  const { t: tCommon } = useTranslation('common');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [draft, setDraft] = useState<AdvancedFilters>(applied);
  const [regions, setRegions] = useState<RegionOption[]>([]);

  useEffect(() => {
    if (open) setDraft(applied);
  }, [open, applied]);

  useEffect(() => {
    let active = true;
    void listRegions(client, city, language)
      .then((items) => {
        if (active) setRegions(items.map((item) => ({ value: item.id, label: item.name })));
      })
      .catch(() => {
        if (active) setRegions([]);
      });
    return () => {
      active = false;
    };
  }, [client, city, language]);

  const patch = (change: Partial<AdvancedFilters>) => setDraft((current) => ({ ...current, ...change }));

  const sorts = useMemo(
    () => [
      { value: 'relevance', label: t('sortRelevance') },
      { value: 'newest', label: t('sortNewest') },
      { value: 'price_asc', label: t('sortPriceAsc') },
      { value: 'price_desc', label: t('sortPriceDesc') },
    ],
    [t],
  );
  const posted = useMemo(
    () => [
      { value: '', label: t('any') },
      { value: '1', label: t('posted1') },
      { value: '7', label: t('posted7') },
      { value: '30', label: t('posted30') },
    ],
    [t],
  );
  const badges = useMemo(
    () => [
      { value: '', label: t('any') },
      { value: 'VERIFIED', label: t('badgeVERIFIED') },
      { value: 'BUSINESS', label: t('badgeBUSINESS') },
    ],
    [t],
  );

  return {
    draft,
    sorts,
    posted,
    badges,
    regions,
    regionOptions: [{ value: '', label: t('any') }, ...regions],
    changeSort: (value: string) => patch({ sort: value as SortKey }),
    changePosted: (value: string) => patch({ postedWithin: value === '' ? null : Number(value) }),
    changeBadge: (value: string) => patch({ badge: value === '' ? null : (value as SellerBadge) }),
    changeRegion: (value: string) => patch({ region: value === '' ? null : value }),
    currencies: [
      { value: 'CDF', label: 'CDF' },
      { value: 'USD', label: 'USD' },
    ],
    changeCurrency: (value: string) => patch({ currency: value === 'USD' ? 'USD' : 'CDF', priceMin: '', priceMax: '' }),
    changePriceMin: (value: string) => patch({ priceMin: digitsOnly(value) }),
    changePriceMax: (value: string) => patch({ priceMax: digitsOnly(value) }),
    apply: () => {
      onApply(swapReversedPrices(draft));
      onClose();
    },
    clear: () => {
      onApply(emptyAdvancedFilters);
      onClose();
    },
    labels: {
      title: t('title'),
      clear: t('clearAll'),
      show: t('show'),
      sort: t('sort'),
      price: t('price'),
      currency: t('currency'),
      min: t('min'),
      max: t('max'),
      posted: t('postedWithin'),
      badge: t('sellerBadge'),
      region: t('neighborhood'),
      any: t('any'),
      close: tCommon('close'),
    },
  };
};
