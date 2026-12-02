use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::paging::Page;
use kernel::storage::Storage;
use sqlx::PgPool;

use super::backend::SearchBackend;
use super::types::{FacetResponse, SearchPage, SearchQuery, SuggestQuery, SuggestResponse};
use super::{cards, facets, ranking, search_sql, suggest};

#[derive(Clone)]
pub struct SqlSearchBackend {
    pool: PgPool,
    storage: Storage,
}

impl SqlSearchBackend {
    pub fn new(kernel: &Kernel) -> Self {
        Self { pool: kernel.db.pool().clone(), storage: kernel.storage.clone() }
    }
}

impl SearchBackend for SqlSearchBackend {
    async fn search(&self, query: &SearchQuery) -> Result<SearchPage> {
        let weights = ranking::load(&self.pool).await?;
        let (ids, total) =
            futures::try_join!(search_sql::page_ids(&self.pool, query, &weights), search_sql::count(&self.pool, query))?;
        let items = cards::load(&self.pool, &self.storage, &ids, &query.lang).await?;
        Ok(Page::new(items, total, query.page))
    }

    async fn facets(&self, query: &SearchQuery) -> Result<FacetResponse> {
        let shared = facets::compute(&self.pool, query).await?;
        Ok((*shared).clone())
    }

    async fn suggest(&self, query: &SuggestQuery) -> Result<SuggestResponse> {
        suggest::run(&self.pool, query).await
    }
}
