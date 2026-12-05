export type AuthTab = 'login' | 'register';

export type AuthChannel = 'email' | 'whatsapp';

export type AuthIntentKind = 'generic' | 'page' | 'reveal' | 'message' | 'report' | 'favorite' | 'booking' | 'account' | 'follow' | 'post';

export type AuthIntent = {
  kind?: AuthIntentKind;
  tab?: AuthTab;
  returnTo?: string;
  action?: () => void;
};

export type AuthGate = {
  open: (intent?: AuthIntent) => void;
  close: () => void;
  require: (intent?: AuthIntent) => boolean;
  isOpen: boolean;
  kind: AuthIntentKind;
  complete: () => void;
};

export type AuthDraft = {
  tab: AuthTab;
  channel: AuthChannel;
  email: string;
  phone: string;
};

export type RegisterStep = 1 | 2 | 3;

export type BotVerdict = 'ok' | 'bot' | 'locked';

export type AuthCity = { code: string; name: string };
