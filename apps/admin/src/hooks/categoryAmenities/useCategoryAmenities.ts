import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { getCategoryAmenities, setCategoryAmenities } from '@/services/categoryAmenities/categoryAmenities.api';
import { CATEGORY_AMENITY_ERROR_CODES, type AmenityGroupChoice, type CategoryAmenities } from '@/types/categoryAmenities/categoryAmenities';

export const useCategoryAmenities = (categoryId: string) => {
  const { t, i18n } = useTranslation('adminCategoryAmenities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const [data, setData] = useState<CategoryAmenities | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const message = (code: string | null) => (code && (CATEGORY_AMENITY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    void getCategoryAmenities(client, categoryId).then((result) => {
      if (!alive) return;
      setLoading(false);
      if (!result.data) {
        setError(message(result.error));
        return;
      }
      setData(result.data);
      setSelected(new Set(result.data.own));
    }).catch(() => {
      if (!alive) return;
      setLoading(false);
      setError(translate('errors.generic'));
    });
    return () => {
      alive = false;
    };
  }, [client, categoryId]);

  const dirty = useMemo(() => {
    const own = new Set(data?.own ?? []);
    return own.size !== selected.size || [...selected].some((code) => !own.has(code));
  }, [data, selected]);

  const toggle = (code: string) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    return next;
  });

  const toggleGroup = (group: AmenityGroupChoice) => setSelected((current) => {
    const next = new Set(current);
    const all = group.amenities.every((amenity) => next.has(amenity.code));
    group.amenities.forEach((amenity) => (all ? next.delete(amenity.code) : next.add(amenity.code)));
    return next;
  });

  const clear = () => setSelected(new Set());

  const save = async () => {
    setSaving(true);
    setError(null);
    const result = await setCategoryAmenities(client, categoryId, [...selected]).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    setData(result.data);
    setSelected(new Set(result.data.own));
    toast({ title: translate('saved'), tone: 'success' });
  };

  const nameOf = (item: { nameEn: string; nameFr: string }) => (french ? item.nameFr : item.nameEn);
  const inheritedCount = data?.inherited.length ?? 0;
  const mode = selected.size > 0 ? 'own' : inheritedCount > 0 ? 'inherited' : 'all';

  return {
    groups: data?.groups ?? [],
    selected,
    loading,
    saving,
    error,
    dirty,
    toggle,
    toggleGroup,
    clear,
    save,
    nameOf,
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      mode: translate(`mode.${mode}`, { count: inheritedCount }),
      selectedCount: translate('selectedCount', { count: selected.size }),
      clear: translate('clear'),
      save: translate('save'),
      loading: translate('loading'),
      selectGroup: translate('selectGroup'),
    },
  };
};

export type CategoryAmenitiesState = ReturnType<typeof useCategoryAmenities>;
