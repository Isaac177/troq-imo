import { Section } from '@mungini/ui-web';
import BusinessTermsPanel from '@/components/assistantPricing/BusinessTermsPanel';
import PackManagerPanel from '@/components/assistantPricing/PackManagerPanel';
import PlatformPriceForm from '@/components/assistantPricing/PlatformPriceForm';
import { useAssistantPricing } from '@/hooks/assistantPricing/useAssistantPricing';

export default function AssistantPricingView() {
  const view = useAssistantPricing();
  const t = view.t;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section title={t('platformTitle')} description={t('subtitle')}>
        <PlatformPriceForm view={view.price} />
      </Section>
      <BusinessTermsPanel view={view.terms} />
      <PackManagerPanel view={view.packs} />
    </div>
  );
}
