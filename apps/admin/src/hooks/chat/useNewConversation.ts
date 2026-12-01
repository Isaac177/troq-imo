import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, useDebouncedValue } from '@mungini/ui-web';
import { adminChatApi, searchRecipients, type Recipient } from '@/services/chat/chat.api';

type Copy = (key: string, options?: Record<string, string | number>) => string;

export const useNewConversation = (open: boolean, onStarted: (id: string) => Promise<void>) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'chat') as unknown as Copy;
  const { client } = useSession();
  const api = useMemo(() => adminChatApi(client), [client]);
  const [kind, setKind] = useState<'user' | 'owner'>('user');
  const [recipient, setRecipient] = useState('');
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const term = useDebouncedValue(search, 250);

  useEffect(() => {
    if (!open) return;
    let live = true;
    setLoading(true);
    void searchRecipients(client, kind, term)
      .then((items) => {
        if (live) setOptions(items);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [client, kind, term, open]);

  const changeKind = (value: string) => {
    setKind(value === 'owner' ? 'owner' : 'user');
    setRecipient('');
    setSearch('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!recipient) return;
    setBusy(true);
    try {
      const conversation = await api.start({
        kind: 'DIRECT',
        ...(kind === 'user' ? { userId: recipient } : { ownerId: recipient }),
        body: body.trim() || undefined,
      });
      setRecipient('');
      setBody('');
      await onStarted(conversation.id);
    } catch (failure) {
      const code = failure instanceof Error ? failure.message : '';
      toast({ title: t(`errors.${code}`, { defaultValue: t('errors.generic') }), tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return {
    kind,
    changeKind,
    recipient,
    setRecipient,
    search,
    setSearch,
    options,
    loading,
    body,
    setBody,
    busy,
    submit,
    canSubmit: recipient !== '' && !busy,
    kinds: [
      { value: 'user', label: t('admin.user') },
      { value: 'owner', label: t('admin.owner') },
    ],
    labels: {
      title: t('admin.newConversation'),
      type: t('admin.recipientType'),
      recipient: t('admin.recipient'),
      placeholder: t('admin.recipientPlaceholder'),
      searchPlaceholder: t('admin.recipientSearch'),
      empty: t('admin.noRecipients'),
      body: t('admin.firstMessage'),
      start: t('admin.start'),
    },
  };
};
