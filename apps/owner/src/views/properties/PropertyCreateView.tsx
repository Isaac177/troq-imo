import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section } from '@mungini/ui-web';
import PropertyCreateForm from '@/components/properties/PropertyCreateForm';
import { usePropertyCreate } from '@/hooks/properties/usePropertyCreate';
import { useTranslation } from '@mungini/i18n';

export default function PropertyCreateView() {
  const view = usePropertyCreate();
  const { t } = useTranslation('owner');
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/properties"><ArrowLeft aria-hidden="true" />{t('propertiesTitle')}</Link></Button>
      <Section title={view.labels.title} description={view.labels.subtitle} bodyClassName="overflow-visible">
        <PropertyCreateForm view={view} />
      </Section>
    </div>
  );
}
