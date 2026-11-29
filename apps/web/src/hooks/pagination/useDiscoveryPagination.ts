import { useRouter } from 'next/navigation';

export const useDiscoveryPagination = (city: string, search: string) => {
  const router = useRouter();

  return (page: number) => {
    const params = new URLSearchParams({ city, ...(search ? { search } : {}), page: String(page) });
    router.push(`/?${params.toString()}`);
  };
};
