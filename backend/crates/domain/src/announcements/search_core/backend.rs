use std::future::Future;

use kernel::error::Result;

use super::types::{FacetResponse, SearchPage, SearchQuery, SuggestQuery, SuggestResponse};

pub trait SearchBackend: Send + Sync {
    fn search(&self, query: &SearchQuery) -> impl Future<Output = Result<SearchPage>> + Send;

    fn facets(&self, query: &SearchQuery) -> impl Future<Output = Result<FacetResponse>> + Send;

    fn suggest(&self, query: &SuggestQuery) -> impl Future<Output = Result<SuggestResponse>> + Send;
}
