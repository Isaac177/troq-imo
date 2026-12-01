export type NotificationBellRow = {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
};

export type NotificationBellLabels = {
  title: string;
  open: string;
  empty: string;
  markAll: string;
  viewAll: string;
  loadFailed: string;
  retry: string;
};
