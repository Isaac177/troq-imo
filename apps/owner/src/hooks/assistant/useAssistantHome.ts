import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { useAssistantComposer } from '@/hooks/assistant/useAssistantComposer';
import { useAssistantHistory } from '@/hooks/assistant/useAssistantHistory';
import { useAssistantUsage } from '@/hooks/assistant/useAssistantUsage';
import { useKeyboardInset } from '@/hooks/layout/useKeyboardInset';

const SUGGESTIONS = ['createRental', 'createSale', 'fixRejected', 'compareDrafts'];

export const useAssistantHome = () => {
  const [params, setParams] = useSearchParams();
  const { session } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const history = useAssistantHistory();
  const composer = useAssistantComposer({
    propertyId: params.get('property') ?? undefined,
    offerId: params.get('post') ?? undefined,
    onClearContext: () => setParams({}, { replace: true }),
    onChanged: () => {
      setRefreshKey((value) => value + 1);
      void history.refresh();
    },
  });
  const usage = useAssistantUsage(composer.ownerId, refreshKey);
  const keyboardInset = useKeyboardInset();
  const t = composer.labels.translate;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greetingMorning') : hour < 18 ? t('greetingAfternoon') : t('greetingEvening');
  const name = session?.user.firstName ?? '';
  return {
    composer, history, usage, keyboardInset,
    greeting: name ? `${greeting}, ${name}` : greeting,
    subtitle: t('heroSubtitle'),
    suggestions: SUGGESTIONS.map((key) => ({ key, label: t(`suggestions.${key}.label`), prompt: t(`suggestions.${key}.prompt`) })),
    applySuggestion: (prompt: string) => composer.setRequest(prompt),
  };
};
