import { useSession } from '@mungini/session';
import { useTranslation } from '@mungini/i18n';
import { useProduct } from '@/hooks/layout/useProduct';
import type { ModuleDefinition } from '@/types/modules/module';

export const useModuleRoute = (module: ModuleDefinition) => {
  const { can } = useSession();
  const { t } = useTranslation('owner');
  const { stays } = useProduct();
  const permitted = module.permissions?.length
    ? module.permissions.some((permission) => can(permission))
    : !module.permission || can(module.permission);
  const allowed = permitted && (module.requires !== 'stays' || stays);
  return { allowed, label: t('accessDenied'), Component: module.component };
};
