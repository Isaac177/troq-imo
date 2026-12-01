import { useState } from 'react';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import type { BulkAction, BulkDialogView, BulkSetup } from '@/types/bulk/bulk';

const CONCURRENCY = 4;

type Props<Row> = { chosen: ReadonlyMap<string, Row>; setup: BulkSetup<Row>; onSettled: (succeeded: string[]) => void };

export const useBulkRunner = <Row,>({ chosen, setup, onSettled }: Props<Row>) => {
  const labels = useBulkLabels();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [runTotal, setRunTotal] = useState(0);
  const [outcome, setOutcome] = useState<{ succeeded: number; failures: string[] } | null>(null);

  const action: BulkAction<Row> | undefined = setup.actions.find((item) => item.key === activeKey);
  const fields = action?.fields ?? {};
  const ready = (!fields.reason?.required || reason !== '') && (!fields.note?.required || note.trim() !== '');
  const size = chosen.size;

  const start = (key: string) => {
    setActiveKey(key);
    setReason('');
    setNote('');
    setOutcome(null);
    setDone(0);
    setRunTotal(0);
  };

  const close = () => {
    if (!busy) setActiveKey(null);
  };

  const submit = async () => {
    if (!action) return;
    setBusy(true);
    const entries = [...chosen.entries()];
    setRunTotal(entries.length);
    setDone(0);
    const succeeded: string[] = [];
    const failures: string[] = [];
    let cursor = 0;
    const worker = async () => {
      while (cursor < entries.length) {
        const entry = entries[cursor];
        cursor += 1;
        if (!entry) break;
        const [id, row] = entry;
        const error = await action.run(row, { reason, note: note.trim() }).catch(() => 'REQUEST_FAILED');
        if (error === null) succeeded.push(id);
        else failures.push(setup.errorText(error));
        setDone((value) => value + 1);
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, entries.length) }, worker));
    setOutcome({ succeeded: succeeded.length, failures });
    setBusy(false);
    onSettled(succeeded);
  };

  const verbLabel = action ? action.verb : '';
  const shown = outcome ? runTotal : size;
  const dialog: BulkDialogView = {
    open: action !== undefined,
    title: action ? labels.t('confirm', { verb: verbLabel, n: labels.format(shown), noun: setup.noun }) : '',
    run: action ? labels.t('run', { verb: verbLabel, n: labels.format(size), noun: setup.noun }) : '',
    fields,
    reason,
    setReason,
    note,
    setNote,
    ready: ready && size > 0,
    busy,
    finished: outcome !== null,
    progress: runTotal === 0 ? 0 : Math.round((done / runTotal) * 100),
    text: {
      progress: labels.t('progress', { done: labels.format(done), total: labels.format(runTotal) }),
      succeeded: outcome ? labels.t('succeeded', { n: labels.format(outcome.succeeded) }) : '',
      failed: outcome ? labels.t('failed', { n: labels.format(outcome.failures.length) }) : '',
    },
    failures: outcome ? [...new Set(outcome.failures)] : [],
    labels: {
      close: labels.t('close'),
      done: labels.t('done'),
      reasonPlaceholder: labels.t('reasonPlaceholder'),
      notePlaceholder: labels.t('notePlaceholder'),
      noteRequiredPlaceholder: labels.t('noteRequiredPlaceholder'),
      partial: labels.t('partial'),
      sameForAll: labels.t('sameForAll'),
      reason: labels.t('reason'),
    },
    close,
    submit: () => void submit(),
  };

  return { start, dialog, actions: setup.actions.map(({ key, verb, icon, tone }) => ({ key, verb, icon, tone })) };
};
