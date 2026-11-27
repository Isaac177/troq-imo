import { ConfirmDialog } from '@mungini/ui-web';
import type { AgreementsView } from '@/hooks/agreements/useAgreements';

type Props = { confirm: AgreementsView['confirm'] };

export default function AgreementConfirmDialog({ confirm }: Props) {
  return (
    <ConfirmDialog
      open={confirm.open}
      onOpenChange={(open) => {
        if (!open) confirm.onCancel();
      }}
      title={confirm.title}
      description={confirm.description}
      confirmLabel={confirm.confirmLabel}
      cancelLabel={confirm.cancelLabel}
      destructive={confirm.destructive}
      loading={confirm.busy}
      onConfirm={confirm.onConfirm}
    />
  );
}
