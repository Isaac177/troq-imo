import { POST_FIGURES, POST_GATES, POST_GROUPS, POST_SECTIONS } from './postSections';
import { useEntityTabs } from './useEntityTabs';

export const usePostTabs = (postId: string) =>
  useEntityTabs({ namespace: 'adminPostTabs', base: `/api/admin/listings/${postId}`, groups: POST_GROUPS, sections: POST_SECTIONS, figures: POST_FIGURES, gates: POST_GATES });
