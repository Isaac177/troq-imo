use kernel::error::{Error, Result};

use super::messages::{
    APPLICATION_DEADLINE_PASSED, APPLICATION_LISTING_NOT_FOUND, APPLICATION_LISTING_NOT_LIVE, APPLICATION_METHOD_NOT_IN_APP,
    APPLICATION_MODULE_NOT_MOUNTED,
};
use super::queries_apply::VacancyRow;

pub const MODULE: &str = "APPLICATIONS";
pub const IN_APP: &str = "IN_APP";

pub fn check_vacancy(vacancy: &VacancyRow) -> Result<()> {
    if vacancy.listing_type.as_deref() != Some("VACANCY") {
        return Err(Error::not_found(APPLICATION_LISTING_NOT_FOUND));
    }
    if vacancy.status != "LIVE" {
        return Err(Error::conflict(APPLICATION_LISTING_NOT_LIVE));
    }
    let mounted = vacancy.modules.as_ref().is_some_and(|modules| modules.iter().any(|module| module == MODULE));
    if !mounted {
        return Err(Error::conflict(APPLICATION_MODULE_NOT_MOUNTED));
    }
    if vacancy.apply_method.as_deref() != Some(IN_APP) {
        return Err(Error::conflict(APPLICATION_METHOD_NOT_IN_APP));
    }
    if vacancy.deadline_passed {
        return Err(Error::conflict(APPLICATION_DEADLINE_PASSED));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn vacancy() -> VacancyRow {
        VacancyRow {
            id: "l1".into(),
            city_id: "GOMA".into(),
            owner_id: "o1".into(),
            status: "LIVE".into(),
            listing_type: Some("VACANCY".into()),
            title_en: "A".into(),
            title_fr: "A".into(),
            apply_method: Some("IN_APP".into()),
            deadline_passed: false,
            modules: Some(vec!["APPLICATIONS".into()]),
        }
    }

    fn code(result: Result<()>) -> &'static str {
        result.unwrap_err().code().as_str()
    }

    #[test]
    fn a_live_in_app_vacancy_accepts_applications() {
        assert!(check_vacancy(&vacancy()).is_ok());
    }

    #[test]
    fn each_rule_has_its_own_typed_error() {
        let mut v = vacancy();
        v.listing_type = Some("RESUME".into());
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_LISTING_NOT_FOUND");
        let mut v = vacancy();
        v.status = "PAUSED".into();
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_LISTING_NOT_LIVE");
        let mut v = vacancy();
        v.modules = Some(vec![]);
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_MODULE_NOT_MOUNTED");
        let mut v = vacancy();
        v.modules = None;
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_MODULE_NOT_MOUNTED");
        let mut v = vacancy();
        v.apply_method = Some("PHONE".into());
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_METHOD_NOT_IN_APP");
        let mut v = vacancy();
        v.deadline_passed = true;
        assert_eq!(code(check_vacancy(&v)), "APPLICATION_DEADLINE_PASSED");
    }
}
