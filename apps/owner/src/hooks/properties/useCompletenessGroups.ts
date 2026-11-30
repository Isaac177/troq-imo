import { useMemo } from 'react';

export type CompletenessIssue = { key: string; section: string };

export const useCompletenessGroups = (missing: CompletenessIssue[]) => useMemo(() => {
  const groups: Record<string, CompletenessIssue[]> = {};
  for (const issue of missing) {
    groups[issue.section] = [...(groups[issue.section] ?? []), issue];
  }
  return Object.entries(groups);
}, [missing]);
