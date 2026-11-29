import { textTones, type TextTone } from '@mungini/theme/tones';

export type ColumnTone = TextTone | 'muted' | 'none';

const rules: Array<[RegExp, ColumnTone]> = [
  [/^(actions|photo|select|status|state|payment)$/i, 'none'],
  [/(deadline|due|expires|endsOn)/i, 'attention'],
  [/(rating)/i, 'attention'],
  [/(revenue|balance|paid|earned)/i, 'positive'],
  [/(city|address|neighbo|location|zone|place)/i, 'place'],
  [/(owner|guest|assignee|user|role|customer|author|member|agent|requester|permission|people)/i, 'people'],
  [/(amount|price|total|commission|spent|limit|rate|fee|units|capacity|rooms|bookings|reservations|cancellations|reviews|reports|redemptions|revisions|properties|plotArea|weekdays|sortOrder|order|version)/i, 'count'],
  [/(date|updated|created|published|submitted|period|stay)/i, 'muted'],
  [/(name|title|property|plan|reference|case|task|post|template|category|group|model|provider|claim|type|review)/i, 'identity'],
];

export const columnToneFor = (key: string): ColumnTone => rules.find(([pattern]) => pattern.test(key))?.[1] ?? 'none';

export const columnToneClass = (tone: ColumnTone): string => {
  if (tone === 'none') return 'text-foreground';
  if (tone === 'muted') return 'text-muted-foreground';
  return textTones[tone];
};
