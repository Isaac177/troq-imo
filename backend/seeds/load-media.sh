#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
env_file="${ENV_FILE:-$here/../../infra/.env.dev}"
set -a
. "$env_file"
set +a
endpoint="${STORAGE_S3_ENDPOINT:-http://localhost:9100}"
bucket="${STORAGE_BUCKET_PRIVATE:-mungini-private}"
region="${STORAGE_S3_REGION:-us-east-1}"
count=0
while IFS="$(printf '\t')" read -r key file; do
  [ -z "$key" ] && continue
  curl -sS -f -X PUT "$endpoint/$bucket/$key" \
    --aws-sigv4 "aws:amz:$region:s3" \
    --user "$STORAGE_S3_ACCESS_KEY_ID:$STORAGE_S3_SECRET_ACCESS_KEY" \
    -H "Content-Type: image/jpeg" \
    --data-binary "@$here/media/$file" -o /dev/null
  count=$((count + 1))
done < "$here/media-manifest.txt"
echo "uploaded $count objects to $bucket"
