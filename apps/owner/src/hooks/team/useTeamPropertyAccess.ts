import { useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import type { MemberView, PropertyView } from '@/services/owner/owner.api';
import { listPropertyGrants, savePropertyGrants } from '@/services/team/team.api';
import type { PropertyGrantView } from '@/types/team/team';
import { useTeamCopy } from './useTeamCopy';

type Options = {
  client: SessionClient;
  ownerId: string;
  enabled: boolean;
  properties: PropertyView[];
  grants: PropertyGrantView[];
  permissionNames: string[];
  onGrantsChange: (grants: PropertyGrantView[]) => void;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
};

const displayName = (member: MemberView) => [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email || member.userId;

const propertyName = (property: PropertyView, french: boolean) => {
  const primary = french ? property.nameFr : property.nameEn;
  const fallback = french ? property.nameEn : property.nameFr;
  return primary || fallback || property.id;
};

export const useTeamPropertyAccess = ({ client, ownerId, enabled, properties, grants, permissionNames, onGrantsChange, onNotice, onError }: Options) => {
  const { copy, french } = useTeamCopy();
  const [member, setMember] = useState<MemberView | null>(null);
  const [propertyId, setPropertyIdState] = useState('');
  const [draft, setDraft] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const propertyOptions = useMemo(
    () => properties.map((property) => ({ value: property.id, label: propertyName(property, french) })),
    [properties, french],
  );

  const permissionOptions = useMemo(() => {
    const labels = copy.permissionLabels as Record<string, string>;
    return permissionNames.map((name) => ({ name, label: labels[name] ?? name }));
  }, [permissionNames, copy]);

  useEffect(() => {
    if (!member || !propertyId) {
      setDraft([]);
      return;
    }
    setDraft(
      grants
        .filter((grant) => grant.userId === member.userId && grant.propertyId === propertyId)
        .map((grant) => grant.permission),
    );
  }, [grants, member, propertyId]);

  const openFor = (next: MemberView) => {
    setMember(next);
    setPropertyIdState('');
    setDraft([]);
    void listPropertyGrants(client, ownerId).then((result) => {
      if (result.data) onGrantsChange(result.data);
    });
  };

  const close = () => {
    if (busy) return;
    setMember(null);
    setPropertyIdState('');
    setDraft([]);
  };

  const setPropertyId = (value: string) => {
    setPropertyIdState(value);
  };

  const toggle = (permission: string, checked: boolean) => {
    setDraft((current) => (checked ? [...new Set([...current, permission])] : current.filter((value) => value !== permission)));
  };

  const save = async () => {
    if (!enabled || !member || !propertyId) return;
    setBusy(true);
    const result = await savePropertyGrants(client, ownerId, member.userId, propertyId, draft);
    setBusy(false);
    if (result.error || !result.data) {
      onError(copy.error);
      return;
    }
    onGrantsChange(result.data);
    onNotice(copy.propertyAccess.saved);
    setMember(null);
    setPropertyIdState('');
    setDraft([]);
  };

  return {
    open: member !== null,
    openFor,
    memberName: member ? displayName(member) : '',
    propertyOptions,
    propertyId,
    setPropertyId,
    permissionOptions,
    draft,
    toggle,
    save,
    close,
    busy,
    hasProperties: properties.length > 0,
    labels: {
      action: copy.propertyAccess.action,
      title: copy.propertyAccess.title,
      description: copy.propertyAccess.description,
      property: copy.propertyAccess.property,
      chooseProperty: copy.propertyAccess.chooseProperty,
      permissions: copy.propertyAccess.permissions,
      save: copy.propertyAccess.save,
      cancel: copy.cancel,
      emptyProperties: copy.propertyAccess.emptyProperties,
      noProperty: copy.propertyAccess.noProperty,
      none: copy.propertyAccess.none,
    },
  };
};

export type TeamPropertyAccessView = ReturnType<typeof useTeamPropertyAccess>;
