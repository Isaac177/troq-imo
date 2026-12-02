import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { checkImageFile } from '@/utils/catalogImages/imageFile';
import { IMAGE_MIME_TYPES, type ImageDraft } from '@/types/catalogImages/catalogImages';

type Options = { draft: ImageDraft; onPick: (file: File) => void; onDrop: () => void };

export const useImageSelector = ({ draft, onPick, onDrop }: Options) => {
  const { t } = useTranslation('adminCatalogImages');
  const translate = t as unknown as (key: string) => string;
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const localUrl = useMemo(() => (draft.imageFile ? URL.createObjectURL(draft.imageFile) : null), [draft.imageFile]);

  useEffect(() => () => {
    if (localUrl) URL.revokeObjectURL(localUrl);
  }, [localUrl]);

  const choose = () => input.current?.click();

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const issue = checkImageFile(file);
    setProblem(issue ? translate(`errors.${issue}`) : null);
    if (!issue) onPick(file);
  };

  const remove = () => {
    setProblem(null);
    onDrop();
  };

  const shown = draft.removeImage ? null : localUrl ?? draft.imageUrl;

  return {
    input,
    accept: IMAGE_MIME_TYPES.join(','),
    shown,
    problem,
    choose,
    change,
    remove,
    hasImage: shown !== null,
    labels: {
      label: translate('label'),
      caption: translate('caption'),
      upload: translate('upload'),
      replace: translate('replace'),
      remove: translate('remove'),
      previewAlt: translate('previewAlt'),
      fallback: translate('fallback'),
    },
  };
};
