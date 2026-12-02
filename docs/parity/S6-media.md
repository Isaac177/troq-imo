# S6 listing media

Status key: done means written and read-checked only, open means waiting on the owner or another slice.

| Item | Where | Status |
|---|---|---|
| Migrations 00105, 00106: public key, size, derivatives, hash, processing status | `backend/migrations` | done |
| Kernel public storage visibility, `public_url`, cache control per key | `kernel/src/storage` | done |
| Upload pipeline: type sniffing, 5 MB cap, decode limits, 320, 640 and 1600 px WebP derivatives, SHA-256 hash | `announcements/media_image.rs`, `media_publish.rs`, `media_ingest.rs` | done |
| Category photo limit `MEDIA_LIMIT_REACHED`, `MEDIA_UNSUPPORTED`, `MEDIA_CORRUPT` | `media_limits.rs`, `media_messages.rs` | done |
| Readers return permanent derivative URLs with signed original fallback: owner and admin views, public detail, report and list covers | `media_urls.rs`, `media_public.rs`, `media_service.rs` | done |
| Search card covers | `search_core/covers.rs` | done 02/12/2026 (was still signing originals) |
| Processing of existing and attached rows | `announcements/media_job.rs`, `jobs/src/tasks/media.rs` every 30 s | done 02/12/2026 (module was referenced but missing) |
| Dependencies `image` and `webp` | `domain/Cargo.toml` | added 02/12/2026, owner builds |
| Module declarations for the media files | `announcements/mod.rs` | done 02/12/2026 (nine files were not compiled in) |
| Public bucket variables | `infra/.env.example` | done |

## Open

| Item | Owner |
|---|---|
| Revision media rows (`listing_revision_media`) are not processed by the job | backend |
| Chat, CV, document and agent photo privacy is unchanged and private | none |
| `webp` builds libwebp from C sources: the build machine needs a C compiler | owner |
| Compile and test run | owner |
