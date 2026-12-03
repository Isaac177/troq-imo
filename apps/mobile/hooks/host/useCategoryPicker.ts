import { useState } from 'react';
import type { CategoryNode } from '@mungini/types';

export const useCategoryPicker = (tree: CategoryNode[], onSelect: (id: string) => void) => {
  const [open, setOpen] = useState(false);
  const [trail, setTrail] = useState<CategoryNode[]>([]);
  const current = trail[trail.length - 1] ?? null;
  const items = current ? current.children : tree;

  return {
    open,
    show: () => {
      setTrail([]);
      setOpen(true);
    },
    close: () => setOpen(false),
    items,
    heading: current?.name ?? null,
    canGoBack: trail.length > 0,
    goBack: () => setTrail((value) => value.slice(0, -1)),
    choose: (node: CategoryNode) => {
      if (node.children.length > 0) {
        setTrail((value) => [...value, node]);
        return;
      }
      onSelect(node.id);
      setOpen(false);
    },
    isBranch: (node: CategoryNode) => node.children.length > 0,
  };
};
