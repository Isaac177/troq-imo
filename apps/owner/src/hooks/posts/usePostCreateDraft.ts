import type { Post } from '@/types/posts/posts';
import { createDraftBody, updateDraftBody, type DraftScope } from '@/hooks/posts/postDraftBody';
import { usePostDraft } from '@/hooks/posts/usePostDraft';
import { usePostPhotos } from '@/hooks/posts/usePostPhotos';
import type { PostFieldsView } from '@/hooks/posts/usePostFields';
import type { PostStandaloneView } from '@/hooks/posts/usePostStandalone';

type Props = {
  ownerId: string;
  paramId: string | null;
  fields: PostFieldsView;
  standalone: PostStandaloneView;
  isStandalone: boolean;
  propertyId: string;
  offerKind: string;
  fallbackKind: string;
  onRestore: (post: Post) => void;
  onIdChange: (id: string | null) => void;
};

const filled = (value: string | boolean) => (typeof value === 'string' ? value.trim() !== '' : false);

export const usePostCreateDraft = ({ ownerId, paramId, fields, standalone, isStandalone, propertyId, offerKind, fallbackKind, onRestore, onIdChange }: Props) => {
  const scope: DraftScope = { standalone: isStandalone, propertyId, offerKind, fallbackKind, features: standalone.body };
  const featureValues = Object.values(standalone.body).some((value) => (Array.isArray(value) ? value.length > 0 : typeof value === 'string' ? value.trim() !== '' : value !== null));
  const hasContent = Object.values(fields.values).some(filled) || Boolean(propertyId || offerKind) || (isStandalone && featureValues);
  const snapshot = JSON.stringify([fields.values, isStandalone, propertyId, offerKind, standalone.body]);
  const draft = usePostDraft({
    ownerId,
    paramId,
    snapshot,
    hasContent,
    buildCreate: () => createDraftBody(fields.values, scope),
    buildUpdate: (current) => updateDraftBody(fields.values, scope, { propertyId: current.propertyId ?? null, offerKind: current.offerKind }),
    onRestore,
    onIdChange,
  });
  const photos = usePostPhotos({ post: draft.post, ownerId, ensure: draft.ensure, onChanged: draft.reload });
  return { draft, photos };
};
