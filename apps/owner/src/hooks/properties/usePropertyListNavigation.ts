import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useProperties } from './useProperties';
import type { PropertyView } from '@/services/properties/properties.api';

export const usePropertyListNavigation = () => {
  const view = useProperties();
  const navigate = useNavigate();
  const { t } = useTranslation('owner');

  useEffect(() => {
    if (view.selected) navigate(`/properties/${encodeURIComponent(view.selected.id)}`);
  }, [navigate, view.selected]);

  return {
    ...view,
    ownerLabel: t('owner'),
    openCreatePage: () => navigate('/properties/new'),
    closeCreatePage: () => navigate('/properties'),
    openProperty: (property: PropertyView) => navigate(`/properties/${encodeURIComponent(property.id)}`),
  };
};
