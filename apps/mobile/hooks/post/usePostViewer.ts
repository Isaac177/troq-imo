import { useState } from 'react';

export const usePostViewer = () => {
  const [openAt, setOpenAt] = useState<number | null>(null);

  return {
    visible: openAt !== null,
    startIndex: openAt ?? 0,
    open: (index: number) => setOpenAt(index),
    close: () => setOpenAt(null),
  };
};
