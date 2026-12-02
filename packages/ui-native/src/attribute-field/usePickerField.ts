import { useCallback, useMemo, useState } from 'react';
import type { PickerOption } from './attributeFieldTypes';

type Options = {
  options: PickerOption[];
  value: string;
  selectedLabel?: string;
  search?: string;
  onSearchChange?: (search: string) => void;
  onChange: (value: string) => void;
};

export const usePickerField = ({ options, value, selectedLabel, search, onSearchChange, onChange }: Options) => {
  const [open, setOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState('');
  const remote = onSearchChange !== undefined;
  const query = remote ? (search ?? '') : localQuery;
  const label = selectedLabel ?? options.find((option) => option.value === value)?.label ?? '';
  const visible = useMemo(() => {
    if (remote || query.trim() === '') return options;
    const needle = query.trim().toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(needle));
  }, [options, query, remote]);

  const setQuery = useCallback(
    (next: string) => {
      if (remote) onSearchChange?.(next);
      else setLocalQuery(next);
    },
    [remote, onSearchChange],
  );
  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, [setQuery]);
  const select = useCallback(
    (next: string) => {
      onChange(next);
      close();
    },
    [onChange, close],
  );
  return { open, show: () => setOpen(true), close, label, query, setQuery, visible, select };
};
