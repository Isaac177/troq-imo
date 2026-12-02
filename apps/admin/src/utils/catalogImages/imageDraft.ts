import type { ImageDraft } from '@/types/catalogImages/catalogImages';

export const imageChanged = (draft: ImageDraft): boolean => draft.imageFile !== null || draft.removeImage;

export const pickImage = (file: File): Partial<ImageDraft> => ({ imageFile: file, removeImage: false });

export const dropImage = (draft: ImageDraft): Partial<ImageDraft> => (draft.imageFile ? { imageFile: null } : { removeImage: true });
