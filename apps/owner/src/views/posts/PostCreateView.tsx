import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section } from '@mungini/ui-web';
import PostCreateForm from '@/components/posts/PostCreateForm';
import { usePostCreatePage } from '@/hooks/posts/usePostCreatePage';

export default function PostCreateView() {
  const page = usePostCreatePage();
  const t = page.create.labels.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={page.backHref}><ArrowLeft aria-hidden="true" />{t('back')}</Link></Button>
      <Section title={t('createTitle')} bodyClassName="overflow-visible"><PostCreateForm page={page} /></Section>
    </div>
  );
}
