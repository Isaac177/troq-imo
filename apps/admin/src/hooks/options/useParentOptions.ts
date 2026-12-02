import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { searchParentOptions, searchParentSets } from '@/services/options/options.api';
import { NO_PARENT } from '@/types/options/options';

export const useParentOptions = (locale: string, parentSet: string, enabled: boolean) => {
  const { client } = useSession();
  const [setSearch, setSetSearch] = useState('');
  const [sets, setSets] = useState<SelectOption[]>([]);
  const [optionSearch, setOptionSearch] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const setQuery = useDebouncedValue(setSearch, 250);
  const optionQuery = useDebouncedValue(optionSearch, 250);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    void searchParentSets(client, setQuery).then((result) => {
      if (active) setSets((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.key })));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, enabled, setQuery]);

  useEffect(() => {
    if (!enabled || parentSet === NO_PARENT) {
      setOptions([]);
      return undefined;
    }
    let active = true;
    setOptionsLoading(true);
    void searchParentOptions(client, parentSet, locale, optionQuery).then((result) => {
      if (!active) return;
      setOptionsLoading(false);
      setOptions((result.data?.items ?? []).map((item) => ({ value: item.code, label: item.label || item.code, detail: item.code })));
    }).catch(() => {
      if (active) setOptionsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, locale, enabled, parentSet, optionQuery]);

  return { sets, setSearch, setSetSearch, options, optionSearch, setOptionSearch, optionsLoading };
};
