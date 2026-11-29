'use client';

import { Pagination } from '@mungini/ui-web';
import { useDiscoveryPagination } from '@/hooks/pagination/useDiscoveryPagination';

type Props = {
  city: string;
  search: string;
  page: number;
  pageSize: number;
  total: number;
  basePath?: string;
  params?: Record<string, string>;
};

export default function DiscoveryPagination({ city, search, page, pageSize, total, basePath, params }: Props) {
  const changePage = useDiscoveryPagination(city, search, basePath, params);
  return <Pagination page={page} pageSize={pageSize} total={total} onPageChange={changePage} />;
}
