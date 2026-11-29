import { useSession } from '@mungini/session';
import { useTranslation } from '@mungini/i18n';
import { useProduct } from '@/hooks/layout/useProduct';
import { moduleRegistry } from '@/modules/registry';
import type { ModuleDefinition } from '@/types/modules/module';

export const useModuleRoute = (module: ModuleDefinition) => {
  const { can } = useSession();
  const { t } = useTranslation('admin');
  const { stays, loaded } = useProduct();
  const usable = (candidate: ModuleDefinition) => (candidate.requires !== 'stays' || stays) && (!candidate.permission || can(candidate.permission));
  const allowed = usable(module);
  const fallback = moduleRegistry.find((candidate) => candidate.route !== '/' && usable(candidate));
  const redirectTo = !allowed && loaded && module.route === '/' && fallback ? fallback.route : null;
  return { allowed, redirectTo, label: t('accessDenied'), Component: module.component };
};
