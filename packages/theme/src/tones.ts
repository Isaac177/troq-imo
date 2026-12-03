export const textTones = {
  identity: 'text-tone-identity',
  place: 'text-tone-place',
  count: 'text-tone-count',
  people: 'text-tone-people',
  attention: 'text-tone-attention',
  price: 'text-gold-text',
  problem: 'text-tone-problem',
  positive: 'text-success',
} as const;

export type TextTone = keyof typeof textTones;

export const statusDotTones = {
  muted: 'bg-muted-foreground/30',
  neutral: 'bg-muted-foreground/50',
  primary: 'bg-primary',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
} as const;

export type StatusTone = keyof typeof statusDotTones;

export const statusPillTones = {
  muted: 'bg-muted',
  neutral: 'bg-muted',
  primary: 'bg-primary/10',
  info: 'bg-info/10',
  success: 'bg-success/10',
  warning: 'bg-warning/15',
  danger: 'bg-destructive/10',
} as const satisfies Record<StatusTone, string>;

export const statusTextTones = {
  muted: 'text-muted-foreground',
  neutral: 'text-foreground',
  primary: 'text-primary',
  info: 'text-tone-place',
  success: 'text-success',
  warning: 'text-tone-attention',
  danger: 'text-tone-problem',
} as const satisfies Record<StatusTone, string>;

export const actionTones = {
  neutral: 'text-foreground',
  danger: 'text-tone-problem',
  positive: 'text-success',
  caution: 'text-tone-attention',
  info: 'text-tone-place',
} as const;

export type ActionTone = keyof typeof actionTones;

const dangerKeys = /(^|[-_])(delete|remove|reject|cancel|revoke|suspend|archive|decline|block|disable|discard|void|close|lost|withdraw|expire)([-_]|$)/i;
const positiveKeys = /(^|[-_])(approve|accept|confirm|publish|activate|reinstate|enable|resolve|reopen|paid|won|restore|verify|complete|done|resume)([-_]|$)/i;
const cautionKeys = /(^|[-_])(pause|hold|flag|retry|request|escalate|report|reassign|snooze)([-_]|$)/i;

export const inferActionTone = (key: string, destructive?: boolean): ActionTone => {
  if (destructive || dangerKeys.test(key)) return 'danger';
  if (positiveKeys.test(key)) return 'positive';
  if (cautionKeys.test(key)) return 'caution';
  return 'neutral';
};

const successCodes = /^(ACTIVE|APPROVED|PAID|CONFIRMED|COMPLETED|COMPLETE|LIVE|PUBLISHED|READY|RESOLVED|VERIFIED|ACCEPTED|SETTLED|CHECKED_IN|ANSWERED|CLAIMED|WON)$/;
const warningCodes = /^(PENDING|SUBMITTED|IN_REVIEW|UNDER_REVIEW|REVIEW|AWAITING.*|REQUESTED|CHANGES_REQUESTED|PAUSED|HOLD|ON_HOLD|PARTIAL|PROCESSING|QUEUED|NEEDS_INFORMATION|READY_FOR_REVIEW|EXPIRING|UNDECIDED)$/;
const dangerCodes = /^(REJECTED|CANCELLED|CANCELED|FAILED|EXPIRED|SUSPENDED|DISPUTED|DECLINED|REVOKED|BLOCKED|OVERDUE|LOST|ERROR|NO_SHOW)$/;
const mutedCodes = /^(ARCHIVED|RETIRED|INACTIVE|CLOSED|DRAFT|DISABLED|NONE|UNASSIGNED|SUPERSEDED|WITHDRAWN)$/;
const infoCodes = /^(OPEN|NEW|IN_PROGRESS|ASSIGNED|SENT|SCHEDULED|RUNNING|STARTED)$/;

export const statusToneFor = (code: string | null | undefined): StatusTone => {
  const value = (code ?? '').toUpperCase();
  if (successCodes.test(value)) return 'success';
  if (dangerCodes.test(value)) return 'danger';
  if (warningCodes.test(value)) return 'warning';
  if (infoCodes.test(value)) return 'info';
  if (mutedCodes.test(value)) return 'muted';
  return 'neutral';
};
