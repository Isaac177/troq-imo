import { Select } from '@mungini/ui-web';

type Props = { value: number; onChange: (value: number) => void; options: { value: string; label: string }[]; label: string };

export default function DaysSelect({ value, onChange, options, label }: Props) {
  return (
    <div className="w-[150px]">
      <Select options={options} value={String(value)} onValueChange={(next) => onChange(Number(next))} ariaLabel={label} />
    </div>
  );
}
