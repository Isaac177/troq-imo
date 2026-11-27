import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/cases/useCityTimezone';
import { getPayoutAccount, savePayoutAccount } from '@/services/settings/settings.api';
import type { PayoutAccount, PayoutAccountForm } from '@/types/settings/payout';

const emptyForm = (): PayoutAccountForm => ({
  method: 'MOBILE_MONEY',
  accountName: '',
  accountNumber: '',
  provider: '',
  branch: '',
});

const formOf = (account: PayoutAccount): PayoutAccountForm => ({
  method: account.method,
  accountName: account.accountName,
  accountNumber: account.accountNumber,
  provider: account.provider ?? '',
  branch: account.branch ?? '',
});

const maskAccountNumber = (value: string) => {
  const compact = value.replace(/\s/g, '');
  return compact.length > 4 ? `•••• ${compact.slice(-4)}` : compact;
};

export const usePayoutAccount = () => {
  const { t } = useTranslation('hostSettings');
  const translate = t as unknown as (key: string) => string;
  const { client, session, can } = useSession();
  const timezone = useCityTimezone();
  const hosts = (session?.hosts ?? []).filter((host) => can('billing.payout_details', host.hostId));
  const [hostId, setHostId] = useState('');
  const [account, setAccount] = useState<PayoutAccount | null>(null);
  const [form, setForm] = useState<PayoutAccountForm>(emptyForm);
  const [loadedHostId, setLoadedHostId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!hosts.some((host) => host.hostId === hostId)) setHostId(hosts[0]?.hostId ?? '');
  }, [session, can, hostId]);

  useEffect(() => {
    if (!hostId) {
      setAccount(null);
      setForm(emptyForm());
      setLoadedHostId('');
      setEditing(false);
      setForbidden(false);
      setError('');
      setNotice('');
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    setNotice('');
    setForbidden(false);
    setEditing(false);
    setAccount(null);
    setLoadedHostId('');
    setForm(emptyForm());
    void getPayoutAccount(client, hostId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error) {
        if (result.error === 'FORBIDDEN') {
          setForbidden(true);
          return;
        }
        setError(result.error === 'HOST_NOT_FOUND' || result.error === 'BILLING_NOT_FOUND' ? translate('payoutNotFound') : translate('payoutLoadError'));
        return;
      }
      setAccount(result.data);
      setForm(result.data ? formOf(result.data) : emptyForm());
      setLoadedHostId(hostId);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(translate('payoutLoadError'));
    });
    return () => {
      active = false;
    };
  }, [client, hostId, translate]);

  const message = (code: string) => {
    if (code === 'FORBIDDEN') return translate('payoutForbidden');
    if (code === 'PAYOUT_VERSION_CONFLICT') return translate('payoutConflict');
    if (code === 'MALFORMED_REQUEST') return translate('payoutInvalid');
    if (code === 'BILLING_NOT_FOUND' || code === 'HOST_NOT_FOUND') return translate('payoutNotFound');
    return translate('payoutSaveError');
  };

  const accountName = form.accountName;
  const accountNumber = form.accountNumber;
  const provider = form.provider;
  const branch = form.branch;
  const method = form.method;
  const providerRequired = method === 'MOBILE_MONEY' && provider.trim() === '';
  const complete = accountName.trim() !== '' && accountNumber.trim() !== '' && !providerRequired;
  const canSave = complete && loadedHostId === hostId && !saving && can('billing.payout_details', hostId);

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    setError('');
    setNotice('');
    const input = {
      method,
      accountName: accountName.trim(),
      accountNumber: accountNumber.trim(),
      ...(method === 'MOBILE_MONEY' ? { provider: provider.trim() } : {}),
      ...(method === 'BANK_TRANSFER' && branch.trim() !== '' ? { branch: branch.trim() } : {}),
      ...(account ? { expectedVersion: account.version } : {}),
    };
    try {
      const result = await savePayoutAccount(client, hostId, input);
      if (result.error || !result.data) {
        setError(message(result.error ?? 'INTERNAL_ERROR'));
        if (result.error === 'PAYOUT_VERSION_CONFLICT') {
          const latest = await getPayoutAccount(client, hostId);
          if (!latest.error && latest.data) setAccount(latest.data);
        }
        return;
      }
      setAccount(result.data);
      setForm(formOf(result.data));
      setEditing(false);
      setNotice(translate('payoutSaved'));
    } catch {
      setError(translate('payoutSaveError'));
    } finally {
      setSaving(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void save();
  };

  return {
    available: hosts.length > 0,
    hosts: hosts.map((host) => ({ value: host.hostId, label: host.displayName })),
    showHostSelector: hosts.length > 1,
    hostId,
    setHostId,
    account,
    loaded: loadedHostId !== '' && loadedHostId === hostId,
    maskedNumber: account ? maskAccountNumber(account.accountNumber) : '',
    updatedText: account ? formatDateTime(account.updatedAt, timezone) : '',
    methodLabel: account ? (account.method === 'MOBILE_MONEY' ? translate('payoutMethodMobile') : translate('payoutMethodBank')) : '',
    method,
    setMethod: (value: string) => setForm((current) => ({ ...current, method: value === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'MOBILE_MONEY' })),
    accountName,
    setAccountName: (value: string) => setForm((current) => ({ ...current, accountName: value })),
    accountNumber,
    setAccountNumber: (value: string) => setForm((current) => ({ ...current, accountNumber: value })),
    provider,
    setProvider: (value: string) => setForm((current) => ({ ...current, provider: value })),
    branch,
    setBranch: (value: string) => setForm((current) => ({ ...current, branch: value })),
    methodOptions: [
      { value: 'MOBILE_MONEY', label: translate('payoutMethodMobile') },
      { value: 'BANK_TRANSFER', label: translate('payoutMethodBank') },
    ],
    loading,
    saving,
    editing,
    forbidden,
    error,
    notice,
    canSave,
    startEdit: () => setEditing(true),
    cancelEdit: () => {
      setEditing(false);
      setForm(account ? formOf(account) : emptyForm());
      setError('');
    },
    submit,
    labels: {
      title: translate('payoutTitle'),
      hint: translate('payoutHint'),
      host: translate('payoutHost'),
      method: translate('payoutMethod'),
      accountName: translate('payoutAccountName'),
      accountNumber: translate('payoutAccountNumber'),
      provider: translate('payoutProvider'),
      providerHint: translate('payoutProviderHint'),
      branch: translate('payoutBranch'),
      lastUpdated: translate('payoutLastUpdated'),
      version: translate('payoutVersion'),
      empty: translate('payoutEmpty'),
      emptyHint: translate('payoutEmptyHint'),
      add: translate('payoutAdd'),
      edit: translate('payoutEdit'),
      cancel: translate('payoutCancel'),
      save: translate('save'),
      forbidden: translate('payoutForbidden'),
    },
  };
};
