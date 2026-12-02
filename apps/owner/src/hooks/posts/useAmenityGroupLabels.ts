import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listAmenityGroups } from '@/services/properties/properties.api';

export const useAmenityGroupLabels = () => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const [labels, setLabels] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    void listAmenityGroups(client, i18n.language)
      .then((result) => {
        if (active) setLabels(Object.fromEntries((result.data ?? []).map((group) => [group.code, group.name])));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, i18n.language]);

  return labels;
};
