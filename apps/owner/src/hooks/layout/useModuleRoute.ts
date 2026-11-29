import { useSession } from '@mungini/session';
import { useTranslation } from '@mungini/i18n';
import { useProduct } from '@/hooks/layout/useProduct';
import { moduleRegistry } from '@/modules/registry';
import type { ModuleDefinition } from '@/types/modules/module';

export const useModuleRoute = (module: ModuleDefinition) => {
  const { can } = useSession();
  const { t } = useTranslation('owner');
  const { stays, loaded } = useProduct();
  const usable = (candidate: ModuleDefinition) => {
    const permitted = candidate.permissions?.length
      ? candidate.permissions.some((permission) => can(permission))
      : !candidate.permission || can(candidate.permission);
    return permitted && (candidate.requires !== 'stays' || stays);
  };
  const allowed = usable(module);
  const fallback = moduleRegistry.find((candidate) => candidate.route !== '/' && usable(candidate));
  const redirectTo = !allowed && loaded && module.route === '/' && fallback ? fallback.route : null;
  return { allowed, redirectTo, label: t('accessDenied'), Component: module.component };
};
