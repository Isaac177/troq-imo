import type { ChatSafetyLabels } from './chatTypes';

const REASONS = ['SPAM', 'HARASSMENT', 'FRAUD', 'OFFENSIVE', 'OTHER'];

export const buildChatSafetyLabels = (t: (key: string) => string): ChatSafetyLabels => ({
  menu: t('safety.menu'),
  report: t('safety.report'),
  block: t('safety.block'),
  unblock: t('safety.unblock'),
  reportTitle: t('safety.reportTitle'),
  reportText: t('safety.reportText'),
  reasonLabel: t('safety.reasonLabel'),
  reasons: REASONS.map((value) => ({ value, label: t(`safety.reason${value}`) })),
  notePlaceholder: t('safety.notePlaceholder'),
  submit: t('safety.submit'),
  cancel: t('safety.cancel'),
  failed: t('safety.failed'),
  blockTitle: t('safety.blockTitle'),
  blockText: t('safety.blockText'),
});
