import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });
const audit: SectionDef = { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] };

export const CONVERSATION_CONFIG: RecordConfig = {
  namespace: 'adminConversationDetail',
  basePath: (id) => `/api/admin/chat/conversations/${id}`,
  groups: [
    { key: 'overview', sections: [] },
    { key: 'thread', sections: ['messages'] },
    { key: 'safety', sections: ['reports'] },
    { key: 'audit', sections: ['audit'] },
  ] as TabGroup[],
  sections: [
    { key: 'messages', columns: [user('senderName', 'senderId'), c('senderSide', 'code', 'sm'), c('body'), c('kind', 'code', 'lg'), c('hasImage', 'bool', 'md'), c('createdAt', 'datetime')] },
    { key: 'reports', columns: [c('reasonCode', 'code'), c('status', 'status'), user('reporterName', 'reporterId', 'sm'), user('reportedName', 'reportedId', 'sm'), c('note', 'text', 'lg'), c('createdAt', 'datetime', 'md')] },
    audit,
  ] as SectionDef[],
  gates: { audit: 'audit.read' },
};

export const CHAT_REPORT_CONFIG: RecordConfig = {
  namespace: 'adminChatReportDetail',
  basePath: (id) => `/api/admin/chat/reports/${id}`,
  groups: [
    { key: 'overview', sections: [] },
    { key: 'context', sections: ['conversation'] },
    { key: 'history', sections: ['reporterHistory', 'reportedHistory', 'reportedMessages'] },
    { key: 'audit', sections: ['audit'] },
  ] as TabGroup[],
  sections: [
    { key: 'conversation', columns: [user('senderName', 'senderId'), c('senderSide', 'code', 'sm'), c('body'), c('reported', 'bool', 'sm'), c('hasImage', 'bool', 'lg'), c('createdAt', 'datetime', 'md')] },
    { key: 'reporterHistory', columns: [c('reasonCode', 'code'), c('status', 'status'), user('reportedName', 'reportedId', 'sm'), c('createdAt', 'datetime', 'md')] },
    { key: 'reportedHistory', columns: [c('reasonCode', 'code'), c('status', 'status'), user('reporterName', 'reporterId', 'sm'), c('createdAt', 'datetime', 'md')] },
    { key: 'reportedMessages', columns: [c('conversationNumber', 'record'), c('body'), c('hasImage', 'bool', 'md'), c('createdAt', 'datetime', 'sm')] },
    audit,
  ] as SectionDef[],
  gates: { audit: 'audit.read' },
};
