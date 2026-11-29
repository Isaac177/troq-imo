import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useRevisionEditor } from '@/hooks/properties/useRevisionEditor';
import { createRevision, getRevision, listRevisions } from '@/services/properties/properties.api';
import type { Revision } from '@/services/properties/properties.api';

type EditState = 'loading' | 'ready' | 'underReview' | 'unavailable';

const EDITABLE = ['DRAFT', 'CHANGES_REQUESTED'];

export const usePropertyEdit = () => {
  const { propertyId = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('ownerPosts');
  const { t: common } = useTranslation('common');
  const { client } = useSession();
  const [revision, setRevision] = useState<Revision | null>(null);
  const [state, setState] = useState<EditState>('loading');
  const propertyHref = `/properties/${encodeURIComponent(propertyId)}`;
  const editor = useRevisionEditor(propertyId, revision, setRevision, () => navigate(propertyHref));

  useEffect(() => {
    let active = true;
    setState('loading');
    setRevision(null);
    const load = async () => {
      const list = await listRevisions(client, propertyId, 1);
      if (!active) return;
      if (list.error || !list.data) {
        setState('unavailable');
        return;
      }
      if (list.data.items.some((item) => item.reviewStatus === 'SUBMITTED')) {
        setState('underReview');
        return;
      }
      const editable = list.data.items.find((item) => EDITABLE.includes(item.reviewStatus));
      const result = editable ? await getRevision(client, propertyId, editable.id) : await createRevision(client, propertyId);
      if (!active) return;
      if (result.error || !result.data) {
        setState('unavailable');
        return;
      }
      setRevision(result.data);
      setState('ready');
    };
    void load().catch(() => {
      if (active) setState('unavailable');
    });
    return () => {
      active = false;
    };
  }, [client, propertyId]);

  return {
    editor, state, propertyHref,
    labels: {
      title: t('propertyEditTitle'), underReview: t('propertyEditUnderReview'), unavailable: t('propertyEditUnavailable'),
      back: t('backToProperty'), loading: common('loading'),
    },
  };
};
