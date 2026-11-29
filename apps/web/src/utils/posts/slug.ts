const SEPARATOR = '--';

const words = (value: string) => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 60)
  .replace(/-+$/g, '');

export const postSlug = (title: string, id: string) => {
  const text = words(title);
  return text ? `${text}${SEPARATOR}${id}` : id;
};

export const postIdFromSlug = (slug: string) => {
  const decoded = decodeURIComponent(slug);
  const index = decoded.lastIndexOf(SEPARATOR);
  return index === -1 ? decoded : decoded.slice(index + SEPARATOR.length);
};
