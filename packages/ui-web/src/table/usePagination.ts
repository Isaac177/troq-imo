import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Options = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export const usePagination = ({ page, pageSize, total, onPageChange }: Options) => {
  const pageCount = Math.max(1, Math.ceil(total / Math.max(pageSize, 1)));
  const [draft, setDraft] = useState(String(page));

  useEffect(() => {
    setDraft(String(page));
  }, [page]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(draft);
    if (!draft || !Number.isSafeInteger(value)) {
      setDraft(String(page));
      return;
    }
    const nextPage = Math.max(1, Math.min(pageCount, value));
    setDraft(String(nextPage));
    if (nextPage !== page) onPageChange(nextPage);
  };

  return {
    pageCount,
    draft,
    changeDraft: (value: string) => setDraft(value.replace(/[^0-9]/g, '')),
    submit,
    canPrevious: page > 1,
    canNext: page < pageCount,
    previous: () => onPageChange(Math.max(1, page - 1)),
    next: () => onPageChange(Math.min(pageCount, page + 1)),
  };
};
