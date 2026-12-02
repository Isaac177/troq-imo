import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { listDefinitionGroups, searchChoiceAttributes, searchOptionSets } from '@/services/attributes/definitions.api';

export const useDefinitionOptions = (locale: string, enabled: boolean) => {
  const { client } = useSession();
  const [groups, setGroups] = useState<SelectOption[]>([]);
  const [optionSetSearch, setOptionSetSearch] = useState('');
  const [optionSets, setOptionSets] = useState<SelectOption[]>([]);
  const [parentSearch, setParentSearch] = useState('');
  const [parents, setParents] = useState<SelectOption[]>([]);
  const setQuery = useDebouncedValue(optionSetSearch, 250);
  const parentQuery = useDebouncedValue(parentSearch, 250);

  useEffect(() => {
    let active = true;
    void listDefinitionGroups(client, locale).then((result) => {
      if (active) setGroups((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.label || item.key })));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, locale]);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    void searchOptionSets(client, setQuery).then((result) => {
      if (active) setOptionSets((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.key })));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, enabled, setQuery]);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    void searchChoiceAttributes(client, locale, parentQuery).then((result) => {
      if (active) setParents((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.label || item.key, detail: item.key })));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, locale, enabled, parentQuery]);

  return { groups, optionSets, optionSetSearch, setOptionSetSearch, parents, parentSearch, setParentSearch };
};
