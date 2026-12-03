import type { components } from '@mungini/api';

export type AccountData = components['schemas']['AccountView'];
export type FollowedSeller = components['schemas']['SellerProfile'];
export type Invitation = components['schemas']['MyInvitationView'];
export type InvitationPage = components['schemas']['Envelope_Page_MyInvitationView']['data'];

export type ContactChannel = 'email' | 'whatsapp';

export type ContactOtpInput = {
  channel: ContactChannel;
  contact: string;
  language?: 'en' | 'fr';
};

export type ContactChangeInput = {
  channel: ContactChannel;
  contact: string;
  proof: string;
};

export type PasswordChangeInput = {
  currentPassword: string;
  newPassword: string;
};

export type AccountSection = 'following' | 'security' | 'invitations' | 'privacy' | 'notification-settings' | 'my-posts' | 'drafts' | 'host-contact';
