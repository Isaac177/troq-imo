import { Bell, CalendarClock, CircleAlert, Clock, Heart, MessageCircle, ShieldAlert, Sparkles, Star, Ticket, type LucideIcon } from '@mungini/ui-native';

export type NotificationTone = 'primary' | 'destructive' | 'muted';

type Appearance = { icon: LucideIcon; tone: NotificationTone };

const byType: Record<string, Appearance> = {
  MESSAGE: { icon: MessageCircle, tone: 'primary' },
  TICKET_UPDATE: { icon: Ticket, tone: 'primary' },
  TICKET_ASSIGNED: { icon: Ticket, tone: 'primary' },
  TICKET_COMMENT: { icon: MessageCircle, tone: 'primary' },
  TICKET_RESOLVED: { icon: Ticket, tone: 'primary' },
  SYSTEM_UPDATE: { icon: Bell, tone: 'muted' },
  SECURITY_ALERT: { icon: ShieldAlert, tone: 'destructive' },
  PAYMENT_UPDATE: { icon: Sparkles, tone: 'primary' },
  ORDER_UPDATE: { icon: CalendarClock, tone: 'primary' },
  REVIEW_RECEIVED: { icon: Star, tone: 'primary' },
  ANNOUNCEMENT: { icon: Bell, tone: 'primary' },
  REMINDER: { icon: Clock, tone: 'primary' },
  PROMOTION: { icon: Heart, tone: 'primary' },
  INFO: { icon: Bell, tone: 'muted' },
  ALERT: { icon: CircleAlert, tone: 'destructive' },
};

export const notificationAppearance = (type: string): Appearance => byType[type] ?? { icon: Bell, tone: 'muted' };
