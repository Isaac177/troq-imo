import { useRouter } from 'next/navigation';

export const useDiscoveryPagination = (city: string, search: string, basePath?: string, extra: Record<string, string> = {}) => {
  const router = useRouter();

  return (page: number) => {
    if (basePath) {
      const params = new URLSearchParams({ ...extra, ...(search ? { q: search } : {}), page: String(page) });
      router.push(`${basePath}?${params.toString()}`);
      return;
    }
    const params = new URLSearchParams({ city, ...(search ? { search } : {}), page: String(page) });
    router.push(`/?${params.toString()}`);
  };
};
