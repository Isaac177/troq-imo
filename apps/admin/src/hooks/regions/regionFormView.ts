import type { SelectOption } from '@mungini/ui-web';
import type { RegionEditor } from './useRegionEditor';
import type { useRegionParents } from './useRegionParents';

export type RegionFormView = {
  editor: RegionEditor;
  parents: ReturnType<typeof useRegionParents>;
  cityOptions: SelectOption[];
  levelOptions: SelectOption[];
};
