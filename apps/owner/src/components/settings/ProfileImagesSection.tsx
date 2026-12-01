import { AvatarUploader, Section } from '@mungini/ui-web';
import { useProfileImages } from '@/hooks/settings/useProfileImages';

export const ProfileImagesSection = () => {
  const view = useProfileImages();

  return (
    <>
      <Section title={view.avatar.title}>
        <AvatarUploader name={view.avatar.name} src={view.avatar.src} labels={view.avatar.labels} onUpload={view.avatar.onUpload} onRemove={view.avatar.onRemove} />
      </Section>
      {view.logo ? (
        <Section title={view.logo.title}>
          <AvatarUploader name={view.logo.name} src={view.logo.src} labels={view.logo.labels} onUpload={view.logo.onUpload} onRemove={view.logo.onRemove} />
        </Section>
      ) : null}
    </>
  );
};
