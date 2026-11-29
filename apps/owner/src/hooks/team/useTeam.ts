import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@mungini/session';
import { ownerApi, type InvitationView, type MemberView } from '@/services/owner/owner.api';
import { useTeamAgreement } from './useTeamAgreement';
import { useTeamCopy } from './useTeamCopy';
import { useTeamDirectory } from './useTeamDirectory';
import { useTeamPropertyAccess } from './useTeamPropertyAccess';
import { useTeamTransfers } from './useTeamTransfers';

const PAGE_SIZE = 20;
const PROPERTY_PERMISSIONS = [
  'properties.read',
  'properties.write',
  'properties.configure',
  'inventory.write',
  'inventory.integrations',
  'pricing.write',
  'pricing.campaigns',
  'reservations.read',
  'reservations.write',
  'reservations.guest_details',
  'operations.checkin',
  'operations.housekeeping',
  'operations.maintenance',
  'messages.write',
  'cases.write',
  'reviews.write',
];

export const useTeam = () => {
  const { copy, french } = useTeamCopy();
  const { session, client, can, city, reload } = useSession();
  const api = useMemo(() => ownerApi(client), [client]);
  const owners = session?.owners ?? [];
  const userId = session?.user.id ?? '';
  const permissionLabels = copy.permissionLabels as Record<string, string>;
  const presetLabels = copy.presetLabels as Record<string, string>;
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [members, setMembers] = useState<MemberView[]>([]);
  const [memberTotal, setMemberTotal] = useState(0);
  const [memberPage, setMemberPage] = useState(1);
  const [invitations, setInvitations] = useState<InvitationView[]>([]);
  const [invitationTotal, setInvitationTotal] = useState(0);
  const [invitationPage, setInvitationPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<MemberView | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [preset, setPreset] = useState('');

  const membership = owners.find((owner) => owner.ownerId === ownerId);
  const isPrimary = membership?.isPrimary ?? false;
  const canManage = Boolean(ownerId) && can('owners.team', ownerId);
  const directory = useTeamDirectory({ client, ownerId, canManage, refreshKey, city, french, permissionLabels });
  const propertyPermissionNames = useMemo(
    () => PROPERTY_PERMISSIONS.filter((name) => directory.permissions.some((item) => item.name === name)),
    [directory.permissions],
  );

  useEffect(() => {
    if (!ownerId && owners[0]) setOwnerId(owners[0].ownerId);
  }, [owners, ownerId]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void Promise.all([api.members(ownerId, memberPage, PAGE_SIZE), api.invitations(ownerId, invitationPage, PAGE_SIZE)]).then(([memberResult, invitationResult]) => {
      if (!active) return;
      setLoading(false);
      if (memberResult.error || invitationResult.error) {
        setError(copy.error);
        return;
      }
      setMembers(memberResult.data?.items ?? []);
      setMemberTotal(memberResult.data?.total ?? 0);
      setInvitations(invitationResult.data?.items ?? []);
      setInvitationTotal(invitationResult.data?.total ?? 0);
    });
    return () => {
      active = false;
    };
  }, [api, ownerId, memberPage, invitationPage, refreshKey]);

  const refreshTeam = async () => {
    await reload();
    setRefreshKey((value) => value + 1);
  };

  const propertyAccess = useTeamPropertyAccess({
    client,
    ownerId,
    enabled: canManage,
    properties: directory.properties,
    grants: directory.grants,
    permissionNames: propertyPermissionNames,
    onGrantsChange: directory.setGrants,
    onNotice: setNotice,
    onError: setError,
  });

  const agreement = useTeamAgreement({ client, ownerId, enabled: canManage, timeZone: directory.timeZone, onNotice: setNotice, onError: setError });

  const transfers = useTeamTransfers({
    client,
    ownerId,
    userId,
    isPrimary,
    timeZone: directory.timeZone,
    members: directory.memberOptions,
    onCompleted: refreshTeam,
    onNotice: setNotice,
    onError: setError,
  });

  const openEditor = (member: MemberView) => {
    setEditing(member);
    setDraft(member.permissions);
  };

  const toggle = (permission: string, checked: boolean) => {
    setDraft((current) => (checked ? [...current, permission] : current.filter((value) => value !== permission)));
  };

  const savePermissions = async () => {
    if (!editing) return;
    const result = await api.setPermissions(ownerId, editing.userId, draft);
    if (result.error) {
      setError(copy.error);
      return;
    }
    setMembers((current) => current.map((member) => (member.userId === editing.userId ? { ...member, permissions: draft } : member)));
    setEditing(null);
    setNotice(copy.saved);
  };

  const removeMember = async (member: MemberView) => {
    const result = await api.removeMember(ownerId, member.userId);
    if (result.error === 'PRIMARY_PROTECTED') {
      setError(copy.primaryProtected);
      return;
    }
    if (result.error) {
      setError(copy.error);
      return;
    }
    setMembers((current) => current.filter((item) => item.userId !== member.userId));
    setMemberTotal((current) => Math.max(0, current - 1));
    setNotice(copy.removed);
  };

  const sendInvite = async () => {
    const selected = directory.presets.find((item) => item.code === preset);
    if (!selected) return;
    setInviteError(null);
    const result = await api.invite(ownerId, email.trim(), selected.permissions);
    if (result.error) {
      setInviteError(result.error === 'INVITEE_CITY_MISMATCH' ? copy.inviteCityMismatch : copy.error);
      return;
    }
    setInviteOpen(false);
    setEmail('');
    setPreset('');
    setNotice(copy.movedToInvitations);
    const refreshed = await api.invitations(ownerId, invitationPage, PAGE_SIZE);
    setInvitations(refreshed.data?.items ?? []);
    setInvitationTotal(refreshed.data?.total ?? 0);
  };

  const revoke = async (invitation: InvitationView) => {
    const result = await api.revokeInvitation(ownerId, invitation.id);
    if (result.error) {
      setError(copy.error);
      return;
    }
    setInvitations((current) => current.filter((item) => item.id !== invitation.id));
    setInvitationTotal((current) => Math.max(0, current - 1));
  };

  return {
    owners,
    ownerId,
    setOwnerId,
    members,
    memberTotal,
    memberPage,
    setMemberPage,
    invitations,
    invitationTotal,
    invitationPage,
    setInvitationPage,
    permissions: directory.permissions,
    presets: directory.presets,
    loading,
    error,
    notice,
    editing,
    draft,
    toggle,
    openEditor,
    closeEditor: () => setEditing(null),
    savePermissions,
    removeMember,
    inviteOpen,
    inviteError,
    setInviteOpen,
    email,
    setEmail,
    preset,
    setPreset,
    sendInvite,
    revoke,
    pageSize: PAGE_SIZE,
    canManage,
    isPrimary,
    memberGrants: directory.memberGrants,
    propertyAccess,
    agreement,
    transfers,
    labels: {
      title: copy.title,
      subtitle: copy.subtitle,
      members: copy.members,
      invitations: copy.invitations,
      member: copy.member,
      owner: copy.owner,
      permissions: copy.permissions,
      save: copy.savePermissions,
      remove: copy.removeMember,
      invite: copy.invite,
      email: copy.inviteEmail,
      inviteSend: copy.inviteSend,
      inviteCityHint: copy.inviteCityHint,
      inviteEmpty: copy.invitationsEmpty,
      membersEmpty: copy.membersEmpty,
      cancel: copy.cancel,
      revoke: copy.revoke,
      error: copy.error,
      permissionLabels: (permission: string) => permissionLabels[permission] ?? permission,
      presetLabels: (code: string) => presetLabels[code] ?? code,
    },
  };
};

export type TeamView = ReturnType<typeof useTeam>;
