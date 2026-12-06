import { textPageMetadata } from '@/services/seo/detailMetadata.server';
import TextPageView from '@/components/legal/TextPageView';

export const generateMetadata = () => textPageMetadata('privacy');

export default function Page() {
  return <TextPageView slug="privacy" />;
}
