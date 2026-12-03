import { useCallback, useMemo } from 'react';
import type { OptionItem } from '@mungini/types';
import { optionIcon } from '../icon/optionIcons';

type Options = {
  value: string[];
  onChange: (value: string[]) => void;
  options?: OptionItem[];
  groupLabels?: Record<string, string>;
};

const metaText = (option: OptionItem, key: string) => {
  const entry = option.meta?.[key];
  return typeof entry === 'string' && entry !== '' ? entry : null;
};

export const useMultiChoiceField = ({ value, onChange, options = [], groupLabels }: Options) => {
  const toggle = useCallback(
    (code: string) => onChange(value.includes(code) ? value.filter((entry) => entry !== code) : [...value, code]),
    [value, onChange],
  );

  const sections = useMemo(() => {
    const items = options.map((option) => {
      const icon = metaText(option, 'icon');
      return { code: option.code, label: option.label, group: metaText(option, 'group'), icon: icon === null ? undefined : optionIcon(icon) };
    });
    if (!groupLabels || items.every((item) => item.group === null)) return [{ key: '', label: '', items }];
    const order: string[] = [];
    for (const item of items) {
      const key = item.group ?? '';
      if (!order.includes(key)) order.push(key);
    }
    return order.map((key) => ({ key, label: groupLabels[key] ?? '', items: items.filter((item) => (item.group ?? '') === key) }));
  }, [options, groupLabels]);

  return { toggle, sections, isSelected: (code: string) => value.includes(code) };
};
