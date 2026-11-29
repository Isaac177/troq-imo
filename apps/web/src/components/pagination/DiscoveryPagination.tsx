'use client';

import { Pagination } from '@mungini/ui-web';
import { useDiscoveryPagination } from '@/hooks/pagination/useDiscoveryPagination';

type Props = {
  city: string;
  search: string;
  page: number;
  pageSize: number;
  total: number;
};

export default function DiscoveryPagination({ city, search, page, pageSize, total }: Props) {
  const changePage = useDiscoveryPagination(city, search);
  return <Pagination page={page} pageSize={pageSize} total={total} onPageChange={changePage} />;
}
