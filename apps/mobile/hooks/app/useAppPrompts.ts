import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { readAppPrompts, writeAppPrompts, type AppPromptState } from '@/storage/appPrompts';
import { useAppRelease } from '@/hooks/app/useAppRelease';

const DAY = 86_400_000;
const MIN_LAUNCHES = 5;
const MIN_AGE = 3 * DAY;
const RATE_SNOOZE = 30 * DAY;
const UPDATE_SNOOZE = 3 * DAY;
const RATE_DELAY = 6000;

export type AppPromptKind = 'update' | 'required' | 'rate';

export const useAppPrompts = () => {
  const { t } = useTranslation('mobile');
  const release = useAppRelease();
  const [state, setState] = useState<AppPromptState | null>(null);
  const [rateReady, setRateReady] = useState(false);
  const [dismissed, setDismissed] = useState<AppPromptKind | null>(null);

  useEffect(() => {
    void readAppPrompts().then((stored) => {
      const next = { ...stored, launches: stored.launches + 1 };
      setState(next);
      void writeAppPrompts(next);
    });
    const timer = setTimeout(() => setRateReady(true), RATE_DELAY);
    return () => clearTimeout(timer);
  }, []);

  const save = useCallback((patch: Partial<AppPromptState>) => {
    setState((current) => {
      if (!current) return current;
      const next = { ...current, ...patch };
      void writeAppPrompts(next);
      return next;
    });
  }, []);

  const now = Date.now();
  const hasStore = release.storeUrl !== '';
  const updateDue = release.status === 'optional' && state !== null && (state.updateShownFor !== release.latest || now - state.updateShownAt >= UPDATE_SNOOZE);
  const rateDue =
    state !== null &&
    hasStore &&
    rateReady &&
    release.status !== 'optional' &&
    release.status !== 'required' &&
    state.ratedAt === 0 &&
    state.launches >= MIN_LAUNCHES &&
    now - state.firstSeen >= MIN_AGE &&
    now >= state.rateAfter;

  const kind: AppPromptKind | null = release.status === 'required' ? 'required' : updateDue ? 'update' : rateDue ? 'rate' : null;
  const visible = kind !== null && kind !== dismissed;

  const openStore = () => {
    if (release.storeUrl) void Linking.openURL(release.storeUrl);
  };

  const later = () => {
    if (kind === 'update') save({ updateShownFor: release.latest, updateShownAt: Date.now() });
    if (kind === 'rate') save({ rateAfter: Date.now() + RATE_SNOOZE });
    setDismissed(kind);
  };

  const confirm = () => {
    openStore();
    if (kind === 'rate') save({ ratedAt: Date.now() });
    if (kind === 'update') save({ updateShownFor: release.latest, updateShownAt: Date.now() });
    if (kind !== 'required') setDismissed(kind);
  };

  const copy = {
    update: { title: t('app.updateTitle'), text: t('app.updateText', { version: release.latest }), action: t('app.updateNow') },
    required: { title: t('app.requiredTitle'), text: t('app.requiredText', { version: release.latest }), action: t('app.updateNow') },
    rate: { title: t('app.rateTitle'), text: t('app.rateText'), action: t('app.rateNow') },
  };

  return {
    visible,
    kind,
    copy: kind ? copy[kind] : null,
    notes: kind === 'rate' ? '' : release.notes,
    later,
    confirm,
    laterLabel: t('app.later'),
    closeLabel: t('app.close'),
    dismissable: kind !== 'required',
  };
};
