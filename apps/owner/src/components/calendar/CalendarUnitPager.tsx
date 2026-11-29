import { Pagination } from '@mungini/ui-web';

type Props = {
  page: number;
  pages: number;
  label?: string;
  onPageChange: (page: number) => void;
};

export default function CalendarUnitPager({ page, pages, label, onPageChange }: Props) {
  return (
    <div>
      {label ? <span className="text-label text-muted-foreground">{label}</span> : null}
      <Pagination page={page} pageSize={1} total={pages} onPageChange={onPageChange} showTotal={false} />
    </div>
  );
}
