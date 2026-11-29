import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section, Skeleton } from '@mungini/ui-web';
import PostEditForm from '@/components/posts/PostEditForm';
import { usePostRecord } from '@/hooks/posts/usePostRecord';

export default function PostEditView() {
  const record = usePostRecord();
  const t = record.labels.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={record.postHref}><ArrowLeft aria-hidden="true" />{t('backToPost')}</Link></Button>
      {record.loading ? <Skeleton shape="block" aria-label={t('loading')} /> : null}
      {record.error && !record.post ? <p role="alert" className="text-body text-destructive">{record.error}</p> : null}
      {record.post ? <Section title={t('editPostTitle')}><PostEditForm post={record.post} record={record} /></Section> : null}
    </div>
  );
}
