import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { IconTooltipButton } from '../button/IconTooltipButton';
import { Input } from '../form/Input';
import { useUiCopy } from '../copy/useUiCopy';
import { cn } from '../lib/cn';
import { usePagination } from './usePagination';

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
  showTotal?: boolean;
  disabled?: boolean;
};

export const Pagination = ({ page, pageSize, total, onPageChange, className, showTotal = true, disabled = false }: PaginationProps) => {
  const { pagination } = useUiCopy();
  const view = usePagination({ page, pageSize, total, onPageChange });
  return (
    <div className={cn('flex items-center justify-between gap-3 border-t border-border px-3 py-2.5 md:px-4', className)}>
      {showTotal ? <p className="text-body tabular-nums text-muted-foreground">{pagination.count(total)}</p> : null}
      <div className="flex items-center gap-1">
        <IconTooltipButton icon={<ChevronLeft />} label={pagination.previous} onClick={view.previous} disabled={disabled || !view.canPrevious} />
        <form onSubmit={view.submit} className="flex items-center gap-1">
          <Input type="text" inputMode="numeric" pattern="[0-9]*" value={view.draft} onChange={(event) => view.changeDraft(event.target.value)} aria-label={pagination.jumpToPage} disabled={disabled} className="h-8 w-12 px-1 text-center tabular-nums" />
          <span className="whitespace-nowrap text-label text-muted-foreground">{pagination.ofPages(view.pageCount)}</span>
          <IconTooltipButton type="submit" icon={<ArrowRight />} label={pagination.goToPage} disabled={disabled || view.pageCount <= 1} />
        </form>
        <IconTooltipButton icon={<ChevronRight />} label={pagination.next} onClick={view.next} disabled={disabled || !view.canNext} />
      </div>
    </div>
  );
};
