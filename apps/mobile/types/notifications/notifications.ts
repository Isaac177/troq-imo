import type { components } from '@mungini/api';

export type Notification = components['schemas']['NotificationView'];
export type NotificationPage = components['schemas']['Envelope_Page_NotificationView']['data'];

export type NotificationFilter = 'all' | 'unread';

export type NotificationRowModel = {
  id: string;
  title: string;
  body: string;
  typeLabel: string;
  priorityLabel: string;
  readLabel: string;
  timestamp: string;
  read: boolean;
  statusColor: string;
  last: boolean;
  onPress: () => void;
};

export type NotificationsPaginationModel = {
  page: number;
  pageLabel: string;
  previousLabel: string;
  nextLabel: string;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};
