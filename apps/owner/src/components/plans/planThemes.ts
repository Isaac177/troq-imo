export type PlanTheme = {
  surface: string;
  title: string;
  muted: string;
  icon_tone: string;
  price: string;
  button: string;
  padding: string;
  featured: boolean;
};

const solid = (fill: string) => `border-0 shadow-sm ${fill} hover:opacity-90`;

const soft = (tint: string, tone: string, button: string): PlanTheme => ({
  surface: `overflow-hidden ${tint} hover:brightness-110`,
  title: 'text-foreground',
  muted: 'text-muted-foreground',
  icon_tone: tone,
  price: 'text-foreground',
  button,
  padding: 'p-4',
  featured: false,
});

const plain: PlanTheme = { ...soft('bg-muted/50 hover:bg-muted', 'text-muted-foreground', solid('bg-foreground text-background')) };

export const planThemes: Record<string, PlanTheme> = {
  free: plain,
  legacy: { ...plain },
  starter: { ...soft('bg-tone-place/10', 'text-tone-place', solid('bg-tone-place text-background')) },
  pro: {
    surface: 'overflow-hidden bg-primary text-primary-foreground shadow-lg hover:bg-primary-hover lg:-my-2',
    title: 'text-primary-foreground',
    muted: 'text-primary-foreground/80',
    icon_tone: 'text-primary-foreground',
    price: 'text-primary-foreground',
    button: solid('bg-background text-foreground'),
    padding: 'p-5',
    featured: true,
  },
  pro_annual: { ...soft('bg-success/10', 'text-success', solid('bg-success text-background')) },
  agency: { ...soft('bg-tone-people/10', 'text-tone-people', solid('bg-tone-people text-background')) },
  business: {
    surface: 'overflow-hidden bg-foreground text-background hover:bg-foreground/90',
    title: 'text-background',
    muted: 'text-background/70',
    icon_tone: 'text-tone-attention',
    price: 'text-background',
    button: solid('bg-background text-foreground'),
    padding: 'p-5',
    featured: false,
  },
};

export const themeFor = (code: string): PlanTheme => planThemes[code] ?? plain;
