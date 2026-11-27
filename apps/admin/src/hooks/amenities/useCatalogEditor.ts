import { useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { SelectOption } from '@mungini/ui-web';
import { createAmenity, createAmenityGroup, getAmenityGroupNames, getAmenityNames, updateAmenity, updateAmenityGroup } from '@/services/amenities/amenities.api';
import { CATALOG_ERROR_CODES, type AdminAmenity, type AdminAmenityGroup, type AmenityDraft, type CatalogTab } from '@/types/amenities/amenities';

type EditorOptions = { groupOptions: SelectOption[]; onSaved: () => void };

const emptyDraft = (kind: CatalogTab, groupCode = ''): AmenityDraft => ({
  kind,
  code: null,
  nameEn: '',
  nameFr: '',
  groupCode,
  icon: '',
  sortOrder: '',
  active: true,
});

export const useCatalogEditor = ({ groupOptions, onSaved }: EditorOptions) => {
  const { t, i18n } = useTranslation('adminAmenities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [target, setTarget] = useState<CatalogTab | null>(null);
  const [draft, setDraft] = useState<AmenityDraft>(() => emptyDraft('amenities'));
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestToken = useRef(0);
  const french = i18n.language.startsWith('fr');

  const resetMessages = () => {
    setSaving(false);
    setLoading(false);
    setError(null);
    setLoadError(null);
  };

  const message = (code: string | null) => (code && (CATALOG_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreateAmenity = () => {
    requestToken.current += 1;
    resetMessages();
    setTarget('amenities');
    setDraft(emptyDraft('amenities', groupOptions[0]?.value ?? ''));
  };

  const openCreateGroup = () => {
    requestToken.current += 1;
    resetMessages();
    setTarget('groups');
    setDraft(emptyDraft('groups'));
  };

  const openEditAmenity = (item: AdminAmenity) => {
    const token = requestToken.current + 1;
    requestToken.current = token;
    resetMessages();
    setLoading(true);
    setTarget('amenities');
    setDraft({ kind: 'amenities', code: item.code, nameEn: french ? '' : item.name, nameFr: french ? item.name : '', groupCode: item.groupCode, icon: item.icon, sortOrder: String(item.sortOrder), active: item.active });
    void getAmenityNames(client, item.code).then((result) => {
      if (requestToken.current !== token) return;
      setLoading(false);
      const names = result.data;
      if (result.error || !names) {
        setLoadError(translate('errors.namesLoadFailed'));
        return;
      }
      setDraft((current) => ({ ...current, nameEn: names.nameEn || current.nameEn, nameFr: names.nameFr || current.nameFr }));
    }).catch(() => {
      if (requestToken.current !== token) return;
      setLoading(false);
      setLoadError(translate('errors.namesLoadFailed'));
    });
  };

  const openEditGroup = (item: AdminAmenityGroup) => {
    const token = requestToken.current + 1;
    requestToken.current = token;
    resetMessages();
    setLoading(true);
    setTarget('groups');
    setDraft({ kind: 'groups', code: item.code, nameEn: french ? '' : item.name, nameFr: french ? item.name : '', groupCode: '', icon: '', sortOrder: String(item.sortOrder), active: item.active });
    void getAmenityGroupNames(client, item.code).then((result) => {
      if (requestToken.current !== token) return;
      setLoading(false);
      const names = result.data;
      if (result.error || !names) {
        setLoadError(translate('errors.namesLoadFailed'));
        return;
      }
      setDraft((current) => ({ ...current, nameEn: names.nameEn || current.nameEn, nameFr: names.nameFr || current.nameFr }));
    }).catch(() => {
      if (requestToken.current !== token) return;
      setLoading(false);
      setLoadError(translate('errors.namesLoadFailed'));
    });
  };

  const close = () => {
    requestToken.current += 1;
    resetMessages();
    setTarget(null);
  };

  const patch = (changes: Partial<AmenityDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const validationError = () => {
    if (!draft.nameEn.trim() || !draft.nameFr.trim()) return translate('errors.namesRequired');
    if (draft.kind === 'amenities' && !draft.groupCode) return translate('errors.groupRequired');
    if (draft.kind === 'amenities' && !draft.icon) return translate('errors.iconRequired');
    if (draft.sortOrder.trim() !== '' && !Number.isInteger(Number(draft.sortOrder))) return translate('errors.orderInvalid');
    return null;
  };

  const save = async () => {
    const problem = validationError();
    if (problem) {
      setError(problem);
      return;
    }
    const sortOrder = draft.sortOrder.trim() === '' ? undefined : Number(draft.sortOrder);
    const base = { nameEn: draft.nameEn.trim(), nameFr: draft.nameFr.trim(), sortOrder, active: draft.active };
    setSaving(true);
    setError(null);
    const result = draft.kind === 'groups'
      ? draft.code
        ? await updateAmenityGroup(client, draft.code, base)
        : await createAmenityGroup(client, base)
      : draft.code
        ? await updateAmenity(client, draft.code, { ...base, groupCode: draft.groupCode, icon: draft.icon })
        : await createAmenity(client, { ...base, groupCode: draft.groupCode, icon: draft.icon });
    setSaving(false);
    if (result.error || !result.data) {
      setError(message(result.error));
      return;
    }
    setTarget(null);
    onSaved();
  };

  return {
    target,
    draft,
    patch,
    save,
    close,
    saving,
    loading,
    error,
    loadError,
    groupOptions,
    amenityOpen: target === 'amenities',
    groupOpen: target === 'groups',
    isEdit: draft.code !== null,
    iconCaption: draft.icon || translate('dialogs.iconNone'),
    openCreateAmenity,
    openCreateGroup,
    openEditAmenity,
    openEditGroup,
    labels: {
      amenityCreateTitle: translate('dialogs.amenityCreateTitle'),
      amenityEditTitle: translate('dialogs.amenityEditTitle'),
      amenityDescription: translate('dialogs.amenityDescription'),
      groupCreateTitle: translate('dialogs.groupCreateTitle'),
      groupEditTitle: translate('dialogs.groupEditTitle'),
      groupDescription: translate('dialogs.groupDescription'),
      code: translate('dialogs.code'),
      codeHelp: translate('dialogs.codeHelp'),
      nameEn: translate('dialogs.nameEn'),
      nameFr: translate('dialogs.nameFr'),
      groupField: translate('dialogs.groupField'),
      groupPlaceholder: translate('dialogs.groupPlaceholder'),
      icon: translate('dialogs.icon'),
      iconSearch: translate('dialogs.iconSearch'),
      iconEmpty: translate('dialogs.iconEmpty'),
      order: translate('dialogs.order'),
      orderPlaceholder: translate('dialogs.orderPlaceholder'),
      orderHelp: translate(draft.code === null ? 'dialogs.orderHelpCreate' : 'dialogs.orderHelpEdit'),
      active: translate('dialogs.active'),
      activeHelp: translate('dialogs.activeHelp'),
      loadingNames: translate('dialogs.loadingNames'),
      cancel: translate('actions.cancel'),
      save: translate('actions.save'),
    },
  };
};

export type CatalogEditor = ReturnType<typeof useCatalogEditor>;
