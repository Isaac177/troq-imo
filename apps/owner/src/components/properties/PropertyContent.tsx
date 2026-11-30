type Block = { label: string; value: string };

type Props = { descriptions: Block[]; rules: Block[]; policies: Block[] };

const Text = ({ label, value }: Block) => (
  <div className="min-w-0">
    <p className="text-label text-muted-foreground">{label}</p>
    <p className="mt-0.5 whitespace-pre-line text-body text-foreground">{value}</p>
  </div>
);

export default function PropertyContent({ descriptions, rules, policies }: Props) {
  const filled = (blocks: Block[]) => blocks.filter((block) => block.value.trim());
  const sections = [filled(descriptions), filled(rules)].filter((blocks) => blocks.length > 0);
  const chips = filled(policies);
  if (sections.length === 0 && chips.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      {sections.map((blocks) => (
        <div key={blocks[0]?.label} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {blocks.map((block) => <Text key={block.label} {...block} />)}
        </div>
      ))}
      {chips.length > 0 ? (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {chips.map((block) => (
            <div key={block.label}><dt className="text-label text-muted-foreground">{block.label}</dt><dd className="text-body text-foreground">{block.value}</dd></div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
