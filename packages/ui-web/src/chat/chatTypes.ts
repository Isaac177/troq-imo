export type ChatBubbleModel = {
  id: string;
  mine: boolean;
  system: boolean;
  avatarUrl?: string | null;
  support?: boolean;
  imageUrl?: string | null;
  name?: string | null;
  body: string;
  time: string;
  day: string;
};

export type ChatListItem = {
  id: string;
  title: string;
  subtitle: string;
  preview: string;
  time: string;
  unread: number;
  closed: boolean;
  badge?: string;
  avatarUrl?: string | null;
  support?: boolean;
};

export type ChatThreadLabels = {
  placeholder: string;
  send: string;
  earlier: string;
  empty: string;
  closed: string;
  error: string;
  retry: string;
  attach?: string;
  removeImage?: string;
  imageFailed?: string;
  openImage?: string;
  blockedByYou?: string;
  blockedByOther?: string;
};

export type ChatSafetyState = {
  canReport: boolean;
  canBlock: boolean;
  blockedByMe: boolean;
  reportOpen: boolean;
  setReportOpen: (open: boolean) => void;
  blockOpen: boolean;
  setBlockOpen: (open: boolean) => void;
  reason: string;
  setReason: (value: string) => void;
  note: string;
  setNote: (value: string) => void;
  busy: boolean;
  error: string | null;
  submitReport: () => Promise<void>;
  confirmBlock: () => Promise<void>;
  unblock: () => Promise<void>;
};

export type ChatSafetyLabels = {
  menu: string;
  report: string;
  block: string;
  unblock: string;
  reportTitle: string;
  reportText: string;
  reasonLabel: string;
  reasons: { value: string; label: string }[];
  notePlaceholder: string;
  submit: string;
  cancel: string;
  failed: string;
  blockTitle: string;
  blockText: string;
};
