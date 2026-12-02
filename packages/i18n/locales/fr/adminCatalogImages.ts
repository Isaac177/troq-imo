import type { AdminCatalogImagesLocale } from '../en/adminCatalogImages';

export const adminCatalogImages = {
  label: 'Image 3D',
  caption: 'PNG ou JPEG jusqu’à 5 Mo. Sans image, l’icône est affichée à la place.',
  upload: 'Téléverser une image',
  replace: 'Remplacer l’image',
  remove: 'Retirer l’image',
  previewAlt: 'Aperçu de l’image',
  fallback: 'Icône affichée',
  errors: {
    type: 'Seules les images PNG et JPEG sont acceptées.',
    size: 'Cette image dépasse 5 Mo.',
    read: 'Ce fichier n’a pas pu être lu.',
    saveFailed: 'Les informations sont enregistrées mais pas l’image. Rouvrez l’élément pour réessayer.',
    CATALOG_IMAGE_INVALID: 'Cette image n’est pas valide.',
    CATALOG_IMAGE_TOO_LARGE: 'Cette image dépasse 5 Mo.',
    CATALOG_IMAGE_UNSUPPORTED: 'Seules les images PNG et JPEG sont acceptées.',
    CATALOG_IMAGE_NOT_FOUND: 'Cet élément n’existe plus.',
    generic: 'L’image n’a pas pu être enregistrée.',
  },
} satisfies AdminCatalogImagesLocale;
