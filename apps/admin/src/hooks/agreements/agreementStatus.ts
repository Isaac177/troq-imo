import type { StatusTone } from '@mungini/theme/tones';

const statusTones: Record<string, StatusTone> = { DRAFT: 'warning', PUBLISHED: 'success', RETIRED: 'muted' };

export const agreementStatusTone = (status: string): StatusTone => statusTones[status] ?? 'muted';
