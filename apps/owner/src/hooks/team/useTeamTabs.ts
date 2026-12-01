import { useSearchParams } from 'react-router-dom';
import type { UnderlineTabItem } from '@mungini/ui-web';

type Source = {
  labels: { members: string; invitations: string };
  memberTotal: number;
  invitationTotal: number;
  agreement: { visible: boolean; labels: { title: string } };
  transfers: { visible: boolean; labels: { title: string } };
};

export const useTeamTabs = (view: Source, ariaLabel: string) => {
  const [params, setParams] = useSearchParams();
  const items: UnderlineTabItem[] = [
    { value: 'members', label: view.labels.members, count: view.memberTotal },
    { value: 'invitations', label: view.labels.invitations, count: view.invitationTotal },
    ...(view.agreement.visible ? [{ value: 'agreement', label: view.agreement.labels.title }] : []),
    ...(view.transfers.visible ? [{ value: 'transfers', label: view.transfers.labels.title }] : []),
  ];
  const requested = params.get('tab');
  const tab = items.find((item) => item.value === requested)?.value ?? 'members';
  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'members') next.delete('tab');
    else next.set('tab', value);
    setParams(next, { replace: true });
  };
  return { tab, items, choose, label: ariaLabel };
};
