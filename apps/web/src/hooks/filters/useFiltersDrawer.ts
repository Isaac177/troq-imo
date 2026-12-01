import { useState } from 'react';

export const useFiltersDrawer = () => {
  const [open, setOpen] = useState(false);
  return { open, setOpen, close: () => setOpen(false) };
};
