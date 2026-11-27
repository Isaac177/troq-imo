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
