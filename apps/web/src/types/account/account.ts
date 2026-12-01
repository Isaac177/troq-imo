import type { components } from '@mungini/api';

export type AccountData = components['schemas']['AccountView'];
export type FollowedSeller = components['schemas']['SellerProfile'];
export type AccountTab = 'profile' | 'security' | 'following' | 'invitations' | 'privacy';

export const ACCOUNT_TABS: AccountTab[] = ['profile', 'security', 'following', 'invitations', 'privacy'];
