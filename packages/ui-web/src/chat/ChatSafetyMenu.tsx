import { Ban, Flag, ShieldCheck } from 'lucide-react';
import { Button } from '../button/Button';
import { Select } from '../form/Select';
import { Textarea } from '../form/Textarea';
import { ActionMenu } from '../menu/ActionMenu';
import { ConfirmDialog } from '../overlay/ConfirmDialog';
import { Dialog } from '../overlay/Dialog';
import type { ChatSafetyLabels, ChatSafetyState } from './chatTypes';

type Props = { state: ChatSafetyState; labels: ChatSafetyLabels };

export const ChatSafetyMenu = ({ state, labels }: Props) => {
  if (!state.canReport && !state.canBlock) return null;
  const items = [
    ...(state.canReport ? [{ key: 'report', label: labels.report, icon: <Flag />, onSelect: () => state.setReportOpen(true) }] : []),
    ...(state.canBlock
      ? [
          state.blockedByMe
            ? { key: 'unblock', label: labels.unblock, icon: <ShieldCheck />, onSelect: () => void state.unblock() }
            : { key: 'block', label: labels.block, icon: <Ban />, destructive: true, separatorBefore: state.canReport, onSelect: () => state.setBlockOpen(true) },
        ]
      : []),
  ];

  return (
    <>
      <ActionMenu items={items} triggerLabel={labels.menu} />
      <Dialog
        open={state.reportOpen}
        onOpenChange={state.setReportOpen}
        title={labels.reportTitle}
        description={labels.reportText}
        size="sm"
        footer={
          <>
            <Button variant="outline" disabled={state.busy} onClick={() => state.setReportOpen(false)}>{labels.cancel}</Button>
            <Button loading={state.busy} onClick={() => void state.submitReport()}>{labels.submit}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Select options={labels.reasons} value={state.reason} onValueChange={state.setReason} ariaLabel={labels.reasonLabel} />
          <Textarea value={state.note} maxLength={500} onChange={(event) => state.setNote(event.target.value)} placeholder={labels.notePlaceholder} aria-label={labels.notePlaceholder} />
          {state.error ? <p role="alert" className="text-label text-destructive">{labels.failed}</p> : null}
        </div>
      </Dialog>
      <ConfirmDialog
        open={state.blockOpen}
        onOpenChange={state.setBlockOpen}
        title={labels.blockTitle}
        description={labels.blockText}
        confirmLabel={labels.block}
        cancelLabel={labels.cancel}
        destructive
        loading={state.busy}
        onConfirm={() => void state.confirmBlock()}
      />
    </>
  );
};
