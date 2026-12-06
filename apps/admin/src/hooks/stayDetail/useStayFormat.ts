import { formatCdf, formatDateTime, formatIsoDay } from '@mungini/utils';
import type { RecordDetailState } from '@/hooks/recordDetail/useRecordDetail';

export const useStayFormat = <R,>(view: RecordDetailState<R>) => ({
  when: (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null),
  day: (value: string | null) => (value ? formatIsoDay(value.slice(0, 10)) : null),
  money: (value: number | null) => (value === null ? null : formatCdf(value, view.labels.language, 0)),
});
