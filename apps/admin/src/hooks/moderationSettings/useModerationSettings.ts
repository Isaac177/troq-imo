import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay, toast } from '@mungini/ui-web';
import { listModerationSettings, updateModerationSetting } from '@/services/moderationSettings/moderationSettings.api';
import { SETTING_ERROR_CODES, SETTING_GROUPS, type ModerationSetting, type SettingRule } from '@/types/moderationSettings/moderationSettings';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useModerationSettings = () => {
  const { t } = useTranslation('adminModerationSettings');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city } = useSession();
  const [saved, setSaved] = useState<Record<string, ModerationSetting>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [problems, setProblems] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void listModerationSettings(client).then((result) => {
      if (!alive) return;
      setLoading(false);
      if (!result.data) {
        setErrorCode(result.error ?? 'INTERNAL_ERROR');
        return;
      }
      setErrorCode(null);
      setSaved(Object.fromEntries(result.data.map((item) => [item.key, item])));
      setDraft(Object.fromEntries(result.data.map((item) => [item.key, String(item.value)])));
    }).catch(() => {
      if (!alive) return;
      setLoading(false);
      setErrorCode('INTERNAL_ERROR');
    });
    return () => {
      alive = false;
    };
  }, [client, city]);

  const change = (key: string, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setProblems((current) => ({ ...current, [key]: '' }));
  };

  const dirty = (key: string) => saved[key] !== undefined && draft[key] !== String(saved[key]?.value);

  const reset = (key: string) => change(key, String(saved[key]?.value ?? ''));

  const save = async (rule: SettingRule) => {
    const raw = (draft[rule.key] ?? '').trim();
    const value = Number(raw);
    if (raw === '' || !Number.isInteger(value) || value < rule.min || value > rule.max) {
      setProblems((current) => ({ ...current, [rule.key]: translate('errors.range', { min: rule.min, max: rule.max }) }));
      return;
    }
    setBusyKey(rule.key);
    const result = await updateModerationSetting(client, rule.key, value).catch(() => null);
    setBusyKey(null);
    if (!result?.data) {
      const code = result?.error ?? null;
      setProblems((current) => ({ ...current, [rule.key]: code && (SETTING_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic') }));
      return;
    }
    const updated = result.data;
    setSaved((current) => ({ ...current, [rule.key]: updated }));
    setDraft((current) => ({ ...current, [rule.key]: String(updated.value) }));
    toast({ title: translate('saved'), tone: 'success' });
  };

  const present = SETTING_GROUPS.map((group) => ({ ...group, rules: group.rules.filter((rule) => saved[rule.key] !== undefined) })).filter((group) => group.rules.length > 0);

  return {
    groups: present,
    draft,
    problems,
    busyKey,
    loading,
    forbidden: isFailureCode(errorCode),
    failed: errorCode !== null && !isFailureCode(errorCode),
    change,
    dirty,
    reset,
    save,
    updatedOn: (key: string) => (saved[key] ? formatDay(saved[key].updatedAt, 'UTC') : null),
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      failed: translate('failed'),
      failedHint: translate('failedHint'),
      save: translate('save'),
      reset: translate('reset'),
      group: (id: string) => translate(`groups.${id}.title`),
      groupHint: (id: string) => translate(`groups.${id}.hint`),
      name: (key: string) => translate(`settings.${key}.name`),
      help: (key: string) => translate(`settings.${key}.help`),
      unit: (unit: string) => translate(`units.${unit}`),
      range: (rule: SettingRule) => translate('rangeHint', { min: rule.min, max: rule.max }),
    },
  };
};

export type ModerationSettingsView = ReturnType<typeof useModerationSettings>;
