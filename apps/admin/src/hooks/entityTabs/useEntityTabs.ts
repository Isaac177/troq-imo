import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { getOverview } from '@/services/detail/detail.api';
import type { SectionDef, TabGroup } from '@/types/detail/detail';

export type FigureDef = { key: string; kind: 'number' | 'money' | 'decimal' };

type Config = { namespace: string; base: string; groups: TabGroup[]; sections: SectionDef[]; figures: FigureDef[]; gates?: Record<string, string> };

type Overview = { id: string; figures: Record<string, number | null> };

export const useEntityTabs = ({ namespace, base, groups, sections, figures, gates = {} }: Config) => {
  const { t, i18n } = useTranslation(namespace as 'admin');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city, can } = useSession();
  const timezone = useCityTimezone();
  const [params, setParams] = useSearchParams();
  const [record, setRecord] = useState<Overview | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';

  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  const failure = () => translate('error');

  useEffect(() => {
    let active = true;
    setError(null);
    void getOverview<Overview>(client, base).then((result) => {
      if (!active) return;
      if (!result.data) {
        setError(failure());
        return;
      }
      setRecord(result.data.record);
      setCounts(result.data.counts);
    }).catch(() => active && setError(failure()));
    return () => {
      active = false;
    };
  }, [client, city, base]);

  const visible = groups.filter((item) => !gates[item.key] || can(gates[item.key] as string));
  const group = visible.find((item) => item.key === params.get('tab'))?.key ?? visible[0]?.key ?? '';
  const groupSections = visible.find((item) => item.key === group)?.sections ?? [];
  const section = groupSections.includes(params.get('section') ?? '') ? (params.get('section') as string) : (groupSections[0] ?? '');
  const number = new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 2 });
  const format = (def: FigureDef, value: number | null | undefined) => {
    if (value === null || value === undefined) return '-';
    return def.kind === 'money' ? formatCdf(value, language, 0) : number.format(Number(value));
  };

  return {
    t: translate,
    error,
    counts,
    groups: visible,
    group,
    section,
    base,
    failure,
    def: sections.find((item) => item.key === section) ?? null,
    chooseGroup: (key: string) => setParams({ tab: key }, { replace: true }),
    chooseSection: (key: string) => setParams({ tab: group, section: key }, { replace: true }),
    figures: figures.map((def) => ({ key: def.key, label: translate(`figures.${def.key}`), value: format(def, record?.figures[def.key]) })),
    ready: record !== null,
    labels: {
      header: (key: string) => translate(`columns.${key}`),
      status: (code: string) => lookup('statuses', code),
      yes: translate('yes'),
      no: translate('no'),
      language,
      timezone,
    },
  };
};

export type EntityTabsView = ReturnType<typeof useEntityTabs>;
