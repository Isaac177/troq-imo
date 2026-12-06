import { buildVersion } from '@/env';
import BrandLogo from '@/components/layout/BrandLogo';
import FooterColumn from '@/components/layout/FooterColumn';
import SocialLinks from '@/components/layout/SocialLinks';
import type { FooterData } from '@/types/social/social';

type Props = { data: FooterData };

export default function SiteFooter({ data }: Props) {
  return (
    <footer className="mt-auto bg-muted/60">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-3 py-8 md:px-6 md:py-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <BrandLogo label={data.appName} />
            <p className="max-w-[280px] text-label text-muted-foreground">{data.labels.tagline}</p>
            <p className="text-body font-semibold">{data.labels.follow}</p>
            <SocialLinks />
          </div>
          <FooterColumn title={data.labels.explore} links={data.explore} />
          <FooterColumn title={data.labels.categories} links={data.categories} />
          <FooterColumn title={data.labels.cities} links={data.cities} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-label text-muted-foreground">
          <p>
            © {data.year} {data.appName}. {data.labels.rights}
          </p>
          {buildVersion ? <p>v{buildVersion}</p> : null}
        </div>
      </div>
    </footer>
  );
}
