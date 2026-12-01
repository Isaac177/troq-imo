import { useState } from 'react';

export const useFilterGroup = (defaultOpen: boolean) => {
  const [open, setOpen] = useState(defaultOpen);
  return { open, toggle: () => setOpen((current) => !current) };
};
