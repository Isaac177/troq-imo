export type GlyphShape =
  | { kind: 'path'; d: string; fill?: boolean }
  | { kind: 'rect'; x: number; y: number; width: number; height: number; rx: number }
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: boolean };

export type SocialLink = { key: string; name: string; href: string; shapes: GlyphShape[] };

export type FooterLink = { href: string; label: string };

export type FooterData = {
  year: number;
  appName: string;
  labels: { tagline: string; explore: string; categories: string; cities: string; follow: string; rights: string };
  explore: FooterLink[];
  categories: FooterLink[];
  cities: FooterLink[];
};
