import type { PhotoItem } from '@/utils/media/photoQueue';

export type StoredPhoto = {
  id: string;
  url: string | null;
  fileName: string;
  sizeBytes: number;
  altEn: string;
  altFr: string;
  isCover: boolean;
  status?: string;
};

export type PhotoUploadPayload = {
  fileName: string;
  mimeType: string;
  contentBase64: string;
  altEn: string;
  altFr: string;
};

export type PhotoUploadResult = {
  id?: string;
  url?: string | null;
  error?: string | null;
  stored?: StoredPhoto;
};

export type PhotoManagerLabels = {
  dropTitle: string;
  dropHint: string;
  dropRules: string;
  choose: string;
  cover: string;
  setCover: string;
  remove: string;
  editAlt: string;
  altTitle: string;
  altDescription: string;
  altEn: string;
  altFr: string;
  altSave: string;
  altCancel: string;
  select: string;
  selectAll: string;
  clearSelection: string;
  selected: string;
  removeSelected: string;
  moveLeft: string;
  moveRight: string;
  waiting: string;
  uploading: string;
  done: string;
  failed: string;
  invalid: string;
  retry: string;
  retryAll: string;
  cancel: string;
  summary: string;
  empty: string;
  limitReached: string;
  reuse: string;
  reuseTitle: string;
  reuseEmpty: string;
  reuseConfirm: string;
  reuseClose: string;
  uploadingNow: string;
};

export type PhotoManagerView = {
  items: PhotoItem[];
  labels: PhotoManagerLabels;
  total: number;
  summary: { total: number; done: number; failed: number; uploading: number; waiting: number };
  limit: number;
  busy: boolean;
  selectionMode: boolean;
  selected: string[];
  allSelected: boolean;
  altTarget: PhotoItem | null;
  altDraft: { altEn: string; altFr: string };
  dragKey: string | null;
  reuseOpen: boolean;
  setReuseOpen: (open: boolean) => void;
  start: (targetId: string) => Promise<boolean>;
  addFiles: (files: File[]) => void;
  remove: (key: string) => void;
  removeSelected: () => void;
  retry: (key: string) => void;
  retryAll: () => void;
  cancel: (key: string) => void;
  setCover: (key: string) => void;
  move: (key: string, delta: number) => void;
  dropOn: (key: string) => void;
  setDragKey: (key: string | null) => void;
  toggleSelect: (key: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  openAlt: (key: string) => void;
  closeAlt: () => void;
  setAltDraft: (field: 'altEn' | 'altFr', value: string) => void;
  saveAlt: () => void;
  notice: string | null;
};
