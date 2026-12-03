export const groupPhone = (raw: string) => {
  const plus = raw.trim().startsWith('+');
  const body = raw.replace(/[^0-9Xx]/g, '').toUpperCase();
  const chunks = (text: string) => (text.match(/.{1,3}/g) ?? []).join(' ');
  if (plus && body.length > 3) return `+${body.slice(0, 3)} ${chunks(body.slice(3))}`;
  return `${plus ? '+' : ''}${chunks(body)}`;
};

export const telHref = (raw: string) => `tel:+${raw.replace(/[^0-9]/g, '')}`;

export const whatsappHref = (raw: string, text: string) => `https://wa.me/${raw.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
