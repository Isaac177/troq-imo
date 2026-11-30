import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listDocumentTypes, type DocumentType } from '@/services/properties/properties.api';

export const usePostDocumentTypes = (current: string) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('ownerPostEditor');
  const translate = t as unknown as (key: string) => string;
  const [documents, setDocuments] = useState<DocumentType[]>([]);

  useEffect(() => {
    let active = true;
    void listDocumentTypes(client).then((result) => { if (active) setDocuments(result.data ?? []); }).catch(() => undefined);
    return () => { active = false; };
  }, [client]);

  const fr = i18n.language.startsWith('fr');
  const options = documents.map((item) => ({ value: item.code, label: fr ? item.nameFr || item.nameEn : item.nameEn || item.nameFr }));
  return {
    options: current && !options.some((option) => option.value === current) ? [...options, { value: current, label: current }] : options,
    placeholder: translate('documentTypePlaceholder'),
  };
};
