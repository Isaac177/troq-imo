import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { CityOption } from '@/types/layout/header';
import { CITY_COOKIE, cityFromSegment, segmentFromCity } from '@/utils/posts/city';

const writeCityCookie = (code: string) => {
  document.cookie = `${CITY_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
};

export const useCityPicker = (cities: CityOption[], initialCity: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const { city: sessionCity, setCity } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const [open, setOpen] = useState(false);
  const fromPath = cityFromSegment(pathname.split('/')[1] ?? '');
  const city = fromPath ?? initialCity;

  useEffect(() => {
    if (fromPath) writeCityCookie(fromPath);
    if (sessionCity !== city) void setCity(city);
  }, [city, fromPath, sessionCity, setCity]);

  const choose = (code: string) => {
    writeCityCookie(code);
    void setCity(code);
    setOpen(false);
    if (fromPath) router.push(`/${segmentFromCity(code)}/posts`);
    else router.refresh();
  };

  return {
    open,
    setOpen,
    city,
    cityName: cities.find((item) => item.code === city)?.name ?? city,
    options: cities,
    choose,
    label: t('chooseCity'),
  };
};
