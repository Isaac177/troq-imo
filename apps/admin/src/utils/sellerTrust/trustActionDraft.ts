import { LIMIT_DAYS_MAX, NOTE_MAX, type TrustAction, type TrustActionDraft, type TrustSummary } from '@/types/sellerTrust/sellerTrust';

export const newActionDraft = (action: TrustAction, summary: TrustSummary | null): TrustActionDraft => ({
  level: summary?.verificationLevel ?? 'NONE',
  reasonCode: '',
  reasonLabel: '',
  days: action === 'limit' ? '7' : '',
  note: '',
});

export const validateAction = (action: TrustAction, draft: TrustActionDraft): string | null => {
  if (draft.note.trim().length > NOTE_MAX) return 'noteTooLong';
  if (action === 'strike' && !draft.reasonCode) return 'reasonRequired';
  if (action === 'limit') {
    const days = Number(draft.days);
    if (!Number.isInteger(days) || days < 1 || days > LIMIT_DAYS_MAX) return 'daysInvalid';
  }
  return null;
};
