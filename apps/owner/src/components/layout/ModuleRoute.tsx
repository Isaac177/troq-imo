import { Navigate } from 'react-router-dom';
import { useModuleRoute } from '@/hooks/layout/useModuleRoute';
import type { ModuleDefinition } from '@/types/modules/module';

export default function ModuleRoute({ module }: { module: ModuleDefinition }) {
  const view = useModuleRoute(module);
  if (view.redirectTo) return <Navigate to={view.redirectTo} replace />;
  return view.allowed && view.Component ? <view.Component /> : <p className="text-body text-muted-foreground">{view.label}</p>;
}
