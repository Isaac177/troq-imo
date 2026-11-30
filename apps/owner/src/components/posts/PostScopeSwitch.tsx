import { SegmentedControl } from '@mungini/ui-web';
import type { PostScope } from '@/hooks/posts/usePostCreate';

type Props = {
  value: PostScope;
  onChange: (value: PostScope) => void;
  labels: { aria: string; property: string; standalone: string };
};

export default function PostScopeSwitch({ value, onChange, labels }: Props) {
  return (
    <SegmentedControl
      ariaLabel={labels.aria}
      value={value}
      onChange={(next) => onChange(next as PostScope)}
      items={[{ value: 'property', label: labels.property }, { value: 'standalone', label: labels.standalone }]}
      className="self-start"
    />
  );
}
