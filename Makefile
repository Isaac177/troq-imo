.PHONY: dev dev-infra env-encrypt env-decrypt
SOPS_AGE_KEY_FILE ?= $(HOME)/.config/sops/age/mungini.agekey
export SOPS_AGE_KEY_FILE


dev: dev-infra
	@set -a; . ./infra/.env.dev; set +a; cd backend; exec cargo watch -x 'run -p api --bin mungini-api'

dev-infra:
	@test -f infra/.env.dev || sops decrypt --input-type dotenv --output-type dotenv infra/.env.dev.enc > infra/.env.dev </dev/null || cp infra/.env.example infra/.env.dev
	docker compose --env-file infra/.env.dev -f infra/docker-compose.dev.yml up -d --wait db redis minio
	docker compose --env-file infra/.env.dev -f infra/docker-compose.dev.yml run --rm --no-deps minio-init

env-encrypt:
	sops encrypt --input-type dotenv --output-type dotenv infra/.env.dev > infra/.env.dev.enc </dev/null
	sops encrypt --input-type dotenv --output-type dotenv infra/.env > infra/.env.prod.enc </dev/null
	sops encrypt --input-type json --output-type json infra/secrets/firebase-adminsdk.json > infra/secrets/firebase-adminsdk.json.enc </dev/null

env-decrypt:
	sops decrypt --input-type dotenv --output-type dotenv infra/.env.dev.enc > infra/.env.dev </dev/null
	sops decrypt --input-type dotenv --output-type dotenv infra/.env.prod.enc > infra/.env </dev/null
	sops decrypt --input-type json --output-type json infra/secrets/firebase-adminsdk.json.enc > infra/secrets/firebase-adminsdk.json </dev/null
