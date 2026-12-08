use super::copy::{tpl, Template};

pub static REGISTRATION_OTP_WHATSAPP: Template = tpl(
    "identity.registration_otp.whatsapp",
    "Mungini code",
    "Your code is *{code}*. It expires in 2 minutes.",
    "Code Mungini",
    "Votre code est *{code}*. Il expire dans 2 minutes.",
);

pub static PASSWORD_RESET_OTP_WHATSAPP: Template = tpl(
    "identity.password_reset_otp.whatsapp",
    "Mungini reset code",
    "Your reset code is *{code}*. It expires in 2 minutes. Ignore this if you did not ask for it.",
    "Code de réinitialisation Mungini",
    "Votre code est *{code}*. Il expire dans 2 minutes. Ignorez ce message si vous ne l'avez pas demandé.",
);

pub static PASSWORD_CHANGED_WHATSAPP: Template = tpl(
    "identity.password_changed.whatsapp",
    "Mungini password changed",
    "Your password was changed. If this was not you, reset it now.",
    "Mot de passe Mungini modifié",
    "Votre mot de passe a été modifié. Si ce n'était pas vous, réinitialisez-le maintenant.",
);
