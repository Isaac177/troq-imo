import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay } from '@mungini/utils';
import { getAdminUser, getPermissionCatalog, setAdminUserPermissions, type AdminUserDetail, type PermissionCatalog } from '@/services/admin/users.api';

export const useUserAccess = (userId: string | null, onSaved: () => void) => {
  const { t } = useTranslation('adminUsers');
  const text = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, session } = useSession();
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [catalog, setCatalog] = useState<PermissionCatalog | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const apply = useCallback((next: AdminUserDetail) => {
    setDetail(next);
    setSelected(next.platformPermissions);
  }, []);

  useEffect(() => {
    if (!userId) {
      setDetail(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setNotice(null);
    void Promise.all([getAdminUser(client, userId), catalog ? Promise.resolve({ data: catalog, error: null }) : getPermissionCatalog(client)]).then(([user, permissions]) => {
      if (!active) return;
      setLoading(false);
      if (user.error || !user.data || permissions.error || !permissions.data) {
        setError(text('loadError'));
        return;
      }
      setCatalog(permissions.data);
      apply(user.data);
    });
    return () => {
      active = false;
    };
  }, [client, userId, apply, text]);

  const grantable = useMemo(() => new Set(detail?.grantable ?? []), [detail]);
  const isSelf = Boolean(detail && session?.user.id === detail.user.id);
  const dirty = Boolean(detail) && (selected.length !== detail!.platformPermissions.length || selected.some((name) => !detail!.platformPermissions.includes(name)));

  const groups = useMemo(() => {
    const byDomain = new Map<string, { name: string; label: string; locked: boolean }[]>();
    for (const permission of catalog?.permissions ?? []) {
      const list = byDomain.get(permission.domain) ?? [];
      list.push({ name: permission.name, label: text(`permissions.${permission.name}`), locked: !grantable.has(permission.name) && !selected.includes(permission.name) });
      byDomain.set(permission.domain, list);
    }
    return [...byDomain.entries()].map(([domain, items]) => ({ domain, label: text(`domains.${domain}`), items }));
  }, [catalog, grantable, selected, text]);

  const presets = useMemo(() => (catalog?.presets ?? []).filter((preset) => preset.audience === 'PLATFORM').map((preset) => ({ code: preset.code, label: text(`presets.${preset.code}`), permissions: preset.permissions })), [catalog, text]);

  const save = async () => {
    if (!userId || !dirty) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    const result = await setAdminUserPermissions(client, userId, selected);
    setSaving(false);
    if (result.error || !result.data) {
      const key = `errors.${result.error ?? ''}`;
      const message = text(key);
      setError(message === key ? text('errors.generic') : message);
      return;
    }
    apply(result.data);
    setNotice(text('saved'));
    onSaved();
  };

  return {
    detail, loading, saving, error, notice, selected, groups, presets, isSelf, dirty, save,
    isOn: (name: string) => selected.includes(name),
    toggle: (name: string) => setSelected((current) => (current.includes(name) ? current.filter((item) => item !== name) : [...current, name])),
    applyPreset: (permissions: string[]) => setSelected((current) => [...new Set([...current.filter((name) => !grantable.has(name)), ...permissions.filter((name) => grantable.has(name))])]),
    clearAll: () => setSelected((current) => current.filter((name) => !grantable.has(name))),
    since: (value: string) => formatDay(value, 'UTC'),
    scopeLabel: (type: string) => text(type === 'OWNER' ? 'scopeOwner' : type === 'PLATFORM' ? 'scopePlatform' : 'scopeProperty'),
    effectLabel: (effect: string) => text(effect === 'ALLOW' ? 'overrideAllow' : 'overrideDeny'),
    permissionLabel: (name: string) => text(`permissions.${name}`),
    selectedLabel: (count: number) => text('selectedCount', { count }),
    labels: {
      drawerTitle: text('drawerTitle'), profile: text('profile'), email: text('email'), phone: text('phone'), city: text('city'), owners: text('owners'), noOwners: text('noOwners'), primary: text('primary'),
      platformPermissions: text('platformPermissions'), platformHint: text('platformHint'), quickRoles: text('quickRoles'), applyRole: text('applyRole'), removeAll: text('removeAll'),
      lockedByYou: text('lockedByYou'), selfNotice: text('selfNotice'), overrides: text('overrides'), overridesHint: text('overridesHint'), save: text('save'), saving: text('saving'), close: text('close'),
    },
  };
};
