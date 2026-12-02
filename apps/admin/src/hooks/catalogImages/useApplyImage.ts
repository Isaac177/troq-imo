import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { removeCatalogImage, setCatalogImage } from '@/services/catalogImages/catalogImages.api';
import { imageChanged } from '@/utils/catalogImages/imageDraft';
import type { ImageDraft, ImageTarget } from '@/types/catalogImages/catalogImages';

export const useApplyImage = (target: ImageTarget) => {
  const { t } = useTranslation('adminCatalogImages');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();

  return async (id: string, draft: ImageDraft): Promise<void> => {
    if (!imageChanged(draft)) return;
    const result = await (draft.imageFile
      ? setCatalogImage(client, target, id, draft.imageFile)
      : removeCatalogImage(client, target, id)
    ).catch(() => null);
    if (!result?.data) toast({ title: translate('errors.saveFailed'), tone: 'danger' });
  };
};
