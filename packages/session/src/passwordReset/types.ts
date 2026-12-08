export type ResetChannel = 'email' | 'whatsapp';

export type ResetStep = 'channel' | 'contact' | 'code' | 'password' | 'done';

export type BotProof = { botToken?: string; botSolution?: string };

export type ResetErrorKey =
  | 'contactInvalidEmail'
  | 'contactInvalidPhone'
  | 'codeFormat'
  | 'otpInvalid'
  | 'otpExpired'
  | 'rateLimited'
  | 'botBlocked'
  | 'channelUnavailable'
  | 'network'
  | 'passwordWeak'
  | 'passwordMismatch'
  | 'resetInvalid'
  | 'generic';

export type ResetOptions = {
  language: string;
  botProof?: () => Promise<BotProof>;
  honeypot?: string;
};
