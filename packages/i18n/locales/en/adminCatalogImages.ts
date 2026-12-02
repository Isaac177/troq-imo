export const adminCatalogImages = {
  label: '3D image',
  caption: 'PNG or JPEG up to 5 MB. When no image is set, the icon is shown instead.',
  upload: 'Upload image',
  replace: 'Replace image',
  remove: 'Remove image',
  previewAlt: 'Image preview',
  fallback: 'Icon shown',
  errors: {
    type: 'Only PNG and JPEG images are accepted.',
    size: 'This image is larger than 5 MB.',
    read: 'This file could not be read.',
    saveFailed: 'The details were saved but the image was not. Open the item again to retry.',
    CATALOG_IMAGE_INVALID: 'This image is not valid.',
    CATALOG_IMAGE_TOO_LARGE: 'This image is larger than 5 MB.',
    CATALOG_IMAGE_UNSUPPORTED: 'Only PNG and JPEG images are accepted.',
    CATALOG_IMAGE_NOT_FOUND: 'This item no longer exists.',
    generic: 'The image could not be saved.',
  },
};

export type AdminCatalogImagesLocale = typeof adminCatalogImages;
