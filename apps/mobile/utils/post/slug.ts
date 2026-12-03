const separator = '--';

const words = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');

export const postSlug = (title: string, id: string) => {
  const text = words(title);
  return text ? `${text}${separator}${id}` : id;
};

export const citySegment = (city: string) => (city === 'KIN' ? 'kin' : 'goma');
