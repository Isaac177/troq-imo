use axum::body::Bytes;
use axum::extract::State;
use axum::http::{HeaderMap, StatusCode};
use domain::billing::topups::pay::{PayClient, SIGNATURE_HEADER};
use kernel::kernel::Kernel;

pub async fn callback(State(kernel): State<Kernel>, headers: HeaderMap, raw: Bytes) -> StatusCode {
    let Some(pay) = PayClient::from_env() else {
        return StatusCode::SERVICE_UNAVAILABLE;
    };
    let signature = headers.get(SIGNATURE_HEADER).and_then(|value| value.to_str().ok());
    let Ok(payment) = pay.parse_callback(&raw, signature) else {
        return StatusCode::UNAUTHORIZED;
    };
    let pool = kernel.db.pool();
    let outcome = if agent::is_purchase_reference(&payment.reference) {
        agent::settle_purchase(pool, &payment).await
    } else {
        domain::billing::topups::settle::settle(pool, &payment).await.map(|_| ())
    };
    match outcome {
        Ok(()) => StatusCode::OK,
        Err(error) => {
            tracing::error!(reference = %payment.reference, ?error, "payment callback could not be applied");
            StatusCode::INTERNAL_SERVER_ERROR
        }
    }
}
