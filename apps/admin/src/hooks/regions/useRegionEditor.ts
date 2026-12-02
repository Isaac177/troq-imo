import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { createRegion, updateRegion } from '@/services/regions/regions.api';
import { createRegionBody, newRegion, regionFromRow, slugOf, updateRegionBody, validateRegion } from '@/utils/regions/regionDraft';
import { REGION_ERROR_CODES, type Region, type RegionDraft } from '@/types/regions/regions';

type Options = { defaultCity: string; onSaved: () => void };

export const useRegionEditor = ({ defaultCity, onSaved }: Options) => {
  const { t } = useTranslation('adminRegions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<RegionDraft>(() => newRegion(defaultCity));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = (cityCode: string) => {
    setError(null);
    setDraft(newRegion(cityCode || defaultCity));
    setOpen(true);
  };

  const openCreateIn = (cityCode: string, level: string, parentId: string) => {
    setError(null);
    setDraft({ ...newRegion(cityCode), level, parentId });
    setOpen(true);
  };

  const openEdit = (row: Region) => {
    setError(null);
    setDraft(regionFromRow(row));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<RegionDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const changeNameEn = (value: string) => setDraft((current) => ({ ...current, nameEn: value, slug: current.id || current.slugTouched ? current.slug : slugOf(value) }));
  const changeSlug = (value: string) => patch({ slug: slugOf(value), slugTouched: true });
  const changeCity = (value: string) => patch({ cityCode: value, parentId: '' });
  const changeLevel = (value: string) => patch({ level: value, parentId: '' });

  const addAlias = () => setDraft((current) => {
    const text = current.aliasInput.trim();
    if (!text || current.aliases.some((alias) => alias.toLowerCase() === text.toLowerCase())) return { ...current, aliasInput: '' };
    return { ...current, aliases: [...current.aliases, text], aliasInput: '' };
  });

  const removeAlias = (alias: string) => setDraft((current) => ({ ...current, aliases: current.aliases.filter((item) => item !== alias) }));

  const save = async () => {
    const problem = validateRegion(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.id ? updateRegion(client, draft.id, updateRegionBody(draft)) : createRegion(client, createRegionBody(draft))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (REGION_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.id !== null, draft, saving, error, openCreate, openCreateIn, openEdit, close, patch, changeNameEn, changeSlug, changeCity, changeLevel, addAlias, removeAlias, save };
};

export type RegionEditor = ReturnType<typeof useRegionEditor>;
