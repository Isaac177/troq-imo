import type { LucideIcon } from 'lucide-react';

export type BulkTone = 'positive' | 'attention' | 'problem';

export type BulkValues = { reason: string; note: string };

export type BulkFields = {
  reason?: { options: { value: string; label: string }[]; required: boolean };
  note?: { required: boolean };
};

export type BulkAction<Row> = {
  key: string;
  verb: string;
  icon: LucideIcon;
  tone: BulkTone;
  fields: BulkFields;
  run: (row: Row, values: BulkValues) => Promise<string | null>;
};

export type BulkSetup<Row> = {
  noun: string;
  actions: BulkAction<Row>[];
  errorText: (code: string | null) => string;
};

export type BulkDialogView = {
  open: boolean;
  title: string;
  run: string;
  fields: BulkFields;
  reason: string;
  setReason: (value: string) => void;
  note: string;
  setNote: (value: string) => void;
  ready: boolean;
  busy: boolean;
  finished: boolean;
  progress: number;
  text: { progress: string; succeeded: string; failed: string };
  failures: string[];
  labels: Record<'close' | 'done' | 'reasonPlaceholder' | 'notePlaceholder' | 'noteRequiredPlaceholder' | 'partial' | 'sameForAll' | 'reason', string>;
  close: () => void;
  submit: () => void;
};

export type BulkBarAction = { key: string; verb: string; icon: LucideIcon; tone: BulkTone };

export type BulkLayerView = {
  count: number;
  clear: () => void;
  actions: BulkBarAction[];
  start: (key: string) => void;
  dialog: BulkDialogView;
};
