use std::env;
use std::path::PathBuf;

#[derive(Clone, Debug)]
pub struct NotificationsConfig {
    pub product_name: String,
    pub email_from: String,
    pub resend_api_key: String,
    pub resend_api_url: String,
    pub email_logo_url: String,
    pub whatsapp_access_token: String,
    pub app_env: String,
    pub fcm_server_key: String,
    pub fcm_send_endpoint: String,
    pub google_application_credentials: String,
    pub firebase_service_account_path: String,
    pub guest_base_url: String,
    pub owner_base_url: String,
    pub admin_base_url: String,
    pub chrome_path: Option<String>,
    pub recycle_after: u32,
    pub render_timeout_secs: u64,
    pub assets_dir: PathBuf,
}

fn text(name: &str, default: &str) -> String {
    env::var(name)
        .ok()
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| default.to_string())
}

fn number<T: std::str::FromStr>(name: &str, default: T) -> T {
    env::var(name).ok().and_then(|value| value.trim().parse().ok()).unwrap_or(default)
}

impl NotificationsConfig {
    pub fn from_env() -> Self {
        let chrome = text("DOCUMENT_CHROME_PATH", "");
        Self {
            product_name: text("PRODUCT_NAME", "Mungini"),
            email_from: text("EMAIL_FROM", "Mungini <no-reply@mungini.local>"),
            resend_api_key: text("RESEND_API_KEY", ""),
            resend_api_url: text("RESEND_API_URL", "https://api.resend.com/emails"),
            email_logo_url: text("EMAIL_LOGO_URL", ""),
            whatsapp_access_token: text("WHATSAPP_ACCESS_TOKEN", ""),
            app_env: text("APP_ENV", "development"),
            fcm_server_key: text("FCM_SERVER_KEY", ""),
            fcm_send_endpoint: text("FCM_SEND_ENDPOINT", "https://fcm.googleapis.com/fcm/send"),
            google_application_credentials: text("GOOGLE_APPLICATION_CREDENTIALS", ""),
            firebase_service_account_path: text("FIREBASE_SERVICE_ACCOUNT_PATH", ""),
            guest_base_url: text("GUEST_BASE_URL", "http://localhost:3000"),
            owner_base_url: text("OWNER_BASE_URL", "http://localhost:5174"),
            admin_base_url: text("ADMIN_BASE_URL", "http://localhost:5175"),
            chrome_path: if chrome.is_empty() { None } else { Some(chrome) },
            recycle_after: number("DOCUMENT_RECYCLE_AFTER", 200),
            render_timeout_secs: number("DOCUMENT_RENDER_TIMEOUT_SECS", 30),
            assets_dir: assets_dir(),
        }
    }

    pub fn logo_url(&self) -> String {
        if self.email_logo_url.is_empty() {
            format!("{}/brand/mungini-logo.png", self.guest_base_url.trim_end_matches('/'))
        } else {
            self.email_logo_url.clone()
        }
    }

    pub fn base_url(&self, audience: &str) -> &str {
        match audience {
            "admin" => &self.admin_base_url,
            "owner" => &self.owner_base_url,
            _ => &self.guest_base_url,
        }
    }

    pub fn is_production(&self) -> bool {
        self.app_env == "production"
    }

    pub fn public_base(&self, audience: &str) -> Option<String> {
        let base = self.base_url(audience).trim_end_matches('/');
        if self.is_production() && is_local_address(base) {
            None
        } else {
            Some(base.to_string())
        }
    }
}

fn is_local_address(url: &str) -> bool {
    ["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].iter().any(|host| url.contains(*host))
}

fn assets_dir() -> PathBuf {
    match env::var("APP_BASE_DIR") {
        Ok(dir) if !dir.trim().is_empty() => PathBuf::from(dir),
        _ => PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/notifications"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn base_url_follows_the_audience() {
        let config = NotificationsConfig::from_env();
        assert_eq!(config.base_url("admin"), config.admin_base_url);
        assert_eq!(config.base_url("owner"), config.owner_base_url);
        assert_eq!(config.base_url("guest"), config.guest_base_url);
    }

    #[test]
    fn assets_dir_points_at_the_module_templates() {
        assert!(NotificationsConfig::from_env().assets_dir.join("templates").exists());
    }
}
