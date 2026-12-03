import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay } from '@mungini/utils';
import { hostTimeZone } from '@/utils/host/zone';
import { listInvitations, listMembers } from '@/services/host/team.api';
import type { HostInvitation, HostMember } from '@/types/host/team';

export const useHostTeam = (ownerId: string) => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const [members, setMembers] = useState<HostMember[]>([]);
  const [invitations, setInvitations] = useState<HostInvitation[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [key, setKey] = useState(0);

  useEffect(() => {
    let live = true;
    setState('loading');
    void Promise.all([listMembers(client, ownerId), listInvitations(client, ownerId)]).then(([memberResult, invitationResult]) => {
      if (!live) return;
      setMembers(memberResult.data ?? []);
      setInvitations((invitationResult.data ?? []).filter((item) => item.status === 'PENDING'));
      setState(memberResult.data ? 'ready' : 'error');
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, key]);

  return {
    state,
    reload: () => setKey((value) => value + 1),
    members: members.map((member) => ({
      id: member.userId,
      name: [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email || member.phone || member.userId,
      contact: member.email || member.phone || '',
      primary: member.isPrimary,
      initial: ([...([member.firstName, member.email, member.phone].find(Boolean) ?? '?')][0] ?? '?').toUpperCase(),
    })),
    invitations: invitations.map((item) => ({ id: item.id, email: item.email, expires: formatDay(item.expiresAt, hostTimeZone) })),
    labels: {
      title: t('module.team'),
      back: t('module.back'),
      members: t('module.teamMembers'),
      invitations: t('module.teamInvitations'),
      primary: t('module.primary'),
      noMembers: t('module.noMembers'),
      noInvitations: t('module.noInvitations'),
      error: t('module.loadError'),
      retry: t('module.retry'),
    },
  };
};
