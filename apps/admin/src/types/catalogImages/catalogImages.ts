export type ImageDraft = {
  imageUrl: string | null;
  imageFile: File | null;
  removeImage: boolean;
};

export type ImageTarget = 'category' | 'propertyType';

export type ImageProblem = 'type' | 'size' | 'read';

export const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg'];
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const EMPTY_IMAGE: ImageDraft = { imageUrl: null, imageFile: null, removeImage: false };
