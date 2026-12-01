use axum::extract::Request;
use axum::http::header::AUTHORIZATION;
use axum::http::HeaderValue;
use axum::middleware::Next;
use axum::response::Response;

fn token(query: Option<&str>) -> Option<&str> {
    query?.split('&').find_map(|pair| pair.strip_prefix("token=")).filter(|value| !value.is_empty())
}

pub async fn promote(mut request: Request, next: Next) -> Response {
    if request.headers().get(AUTHORIZATION).is_none() {
        let header = token(request.uri().query()).and_then(|value| HeaderValue::from_str(&format!("Bearer {value}")).ok());
        if let Some(header) = header {
            request.headers_mut().insert(AUTHORIZATION, header);
        }
    }
    next.run(request).await
}
