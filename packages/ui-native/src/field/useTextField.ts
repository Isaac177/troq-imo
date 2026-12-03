import { useState } from 'react';

export const useTextField = (secure: boolean) => {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return {
    focused,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    hidden: secure && !revealed,
    revealed,
    toggleReveal: () => setRevealed((value) => !value),
  };
};
