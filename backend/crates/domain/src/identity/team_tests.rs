use super::*;
use kernel::permissions::names::{BILLING_SETTLEMENTS, PROPERTIES_READ};

#[test]
fn only_delegable_unique_permissions_are_accepted() {
    let values = validate_permissions(&[PROPERTIES_READ.into(), PROPERTIES_READ.into()]).unwrap();
    assert_eq!(values, vec![PROPERTIES_READ]);
    assert_eq!(
        validate_permissions(&[BILLING_SETTLEMENTS.into()]).unwrap_err().code().as_str(),
        "IDENTITY_PERMISSION_INVALID"
    );
}
