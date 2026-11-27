import type { SettlementItemLine } from '@/types/settlements/settlements';

type Labels = { reference: string; rate: string; base: string; commission: string; earned: string };

type Props = { title: string; empty: string; items: SettlementItemLine[]; labels: Labels };

export default function SettlementItemsTable({ title, empty, items, labels }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-muted-foreground">{title}</p>
      {items.length === 0 ? <p className="text-label text-muted-foreground">{empty}</p> : null}
      {items.length > 0 ? (
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full border-collapse text-body">
            <thead>
              <tr className="border-b border-border text-label text-muted-foreground">
                <th scope="col" className="py-1 pr-2 text-left font-medium">{labels.reference}</th>
                <th scope="col" className="hidden py-1 pr-2 text-right font-medium sm:table-cell">{labels.rate}</th>
                <th scope="col" className="hidden py-1 pr-2 text-right font-medium sm:table-cell">{labels.base}</th>
                <th scope="col" className="py-1 pr-2 text-right font-medium">{labels.commission}</th>
                <th scope="col" className="hidden py-1 text-right font-medium sm:table-cell">{labels.earned}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-b-0">
                  <td className="min-w-0 py-1.5 pr-2">
                    <span className={item.referenceMissing ? 'block text-label text-muted-foreground' : 'block truncate'}>{item.reference}</span>
                    <span className="mt-0.5 block text-label tabular-nums text-muted-foreground sm:hidden">{item.earnedText}</span>
                  </td>
                  <td className="hidden py-1.5 pr-2 text-right tabular-nums sm:table-cell">{item.rateText}</td>
                  <td className="hidden py-1.5 pr-2 text-right tabular-nums sm:table-cell">{item.baseText}</td>
                  <td className="whitespace-nowrap py-1.5 pr-2 text-right tabular-nums">{item.commissionText}</td>
                  <td className="hidden whitespace-nowrap py-1.5 text-right tabular-nums sm:table-cell">{item.earnedText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
