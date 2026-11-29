import { useBusinessTerms } from '@/hooks/assistantPricing/useBusinessTerms';
import { usePackManager } from '@/hooks/assistantPricing/usePackManager';
import { usePlatformPrice } from '@/hooks/assistantPricing/usePlatformPrice';

export const useAssistantPricing = () => {
  const price = usePlatformPrice();
  const platformPrice = price.pricing?.cdfPerCredit ?? null;
  const terms = useBusinessTerms(platformPrice);
  const packs = usePackManager(platformPrice);
  return { t: price.labels.t, price, terms, packs };
};
