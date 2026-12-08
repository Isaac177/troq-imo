# Mungini infra

Files in this folder:

- `docker-compose.dev.yml`: local stack. Postgres 17 with PostGIS (`db`, database `mungini_dev`), Redis 7.2 (`redis`), MinIO (dev only, `minio-init` creates the two buckets) and the backend (`api`, built from `Dockerfile`). Container names are `mungini-*-dev`.
- `docker-compose.yml`: production compose for the backend only (`api`). It builds the image on the server from `Dockerfile`, reads `.env` and binds to 127.0.0.1:8080 for a reverse proxy. No registry is used.
- `Dockerfile`: multi-stage build of the `mungini-api` binary from `backend/` (cargo-zigbuild, musl), runtime on alpine with tini, Chromium and fonts for PDF documents. The notification assets and templates are copied to `/notifications`. Its build context is the Mungini root, so `Dockerfile.dockerignore` sits beside it.
- `Dockerfile.dockerignore`: keeps `apps/`, `packages/`, `docs/` and `target/` out of the build context.
- `.env.example`: development configuration template. The local file is `.env.dev`.
- `.env.prod.example`: the production configuration template. The local production file is `.env`. Object storage is Cloudflare R2 through the same `STORAGE_S3_*` names as TROQ: set `STORAGE_S3_ENDPOINT` to the account's R2 endpoint and `STORAGE_S3_REGION=auto`.
- `postgres/init-extensions.sql`: enables PostGIS on first start of the database.

Local development, from the Mungini root:

1. Run `make dev` to start the dependencies and the backend under `cargo watch`. The command creates `infra/.env.dev` from `infra/.env.example` if it is missing waits for the dependencies to be ready, and runs the one-time MinIO bucket setup. Run `make dev-infra` to start and configure only the dependencies.
2. To use the containerized backend instead, run `docker compose --env-file infra/.env.dev -f infra/docker-compose.dev.yml up -d --build`. The first build compiles Rust in release mode and is slow.

When editing `infra/.env.dev`, keep the PostgreSQL password in `DATABASE_URL` in sync with `POSTGRES_PASSWORD`, the Redis password in `REDIS_URL` in sync with `REDIS_PASSWORD`, and the MinIO root credentials in sync with the storage access keys.

The API never loads seeds. It applies migrations at startup only when `AUTO_MIGRATE=true`. The dev env file sets it, and the production compose file defaults it to true, so a new container migrates the database before it serves traffic. Set `AUTO_MIGRATE=false` in `infra/.env` to turn that off. Migrations are sqlx, not an ORM: they never reset the database. The API stops with an error, and the container keeps retrying, when an applied migration was edited, an applied file is missing, or a migration failed half way (each migration runs in one transaction). In production a pending migration containing `DROP SCHEMA`, `DROP DATABASE`, `TRUNCATE` or `DROP TABLE` is refused before anything runs; set `ALLOW_DESTRUCTIVE_MIGRATIONS=true` for one start after reviewing it. `MIGRATIONS_BASELINE` refuses to run on a database with no tables. The binary itself still defaults to false outside compose. `MIGRATIONS_DIR` defaults to `migrations` for `cargo run` from `backend/` and is `/migrations` in the image. `MIGRATIONS_BASELINE=44` records migrations up to 00044 as applied when `_sqlx_migrations` does not exist yet, for databases migrated by hand; remove it once the table exists. `JOBS_ENABLED` defaults to `false`; set it to `true` only after the required schema, notification configuration and contact migration are ready. The owner handles local database migrations and seed runs after the required backup.

Production configuration:

- `infra/.env` is the production environment file and is ignored by Git. Create it from `infra/.env.prod.example` if needed and fill in the real database, Redis, Cloudflare R2 and JWT values on the production owner. Blank values are not usable production credentials.
- Production Postgres and Redis are external to the production compose file. Production object storage is Cloudflare R2.
- The owner handles production builds and deployments. `backend/Cargo.lock` must be committed once Cargo generates it. Compose needs BuildKit (Docker 23 or later).

Registration OTP integration requires `OTP_SIGNING_KEY` with at least 32 bytes. The development example is for local use; the production file requires an independently supplied value. Provider credentials are required before registration delivery can be enabled.

Encrypted configuration (SOPS with age):

- `.sops.yaml` at the Mungini root holds the age public key. `infra/.env.dev.enc`, `infra/.env.prod.enc` and `infra/secrets/firebase-adminsdk.json.enc` are the committed, encrypted copies of `infra/.env.dev`, `infra/.env` and `infra/secrets/firebase-adminsdk.json`. The plaintext files stay ignored by Git.
- The private key is `~/.config/sops/age/mungini.agekey`, outside the repository. Keep a copy in a password manager. Without it the encrypted files cannot be read.
- `make env-encrypt` re-encrypts the three plaintext files after you edit them. `make env-decrypt` writes them back from the encrypted copies, for a fresh clone or a new server. `make dev-infra` decrypts `infra/.env.dev` automatically when it is missing.
- On the production server, copy the private key to the same path (mode 600), install `sops`, then run `make env-decrypt` before `docker compose up`. Decryption of the dotenv files drops blank lines, which is harmless.
- To give another person or server access, add its age public key to `.sops.yaml` and run `sops updatekeys` on each encrypted file.
