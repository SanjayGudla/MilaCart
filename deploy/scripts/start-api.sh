#!/usr/bin/env sh
set -eu

# Run from repo root or apps/api — resolves to apps/api
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
API_DIR="$ROOT/apps/api"

cd "$API_DIR"

echo "→ Running database migrations..."
npx prisma migrate deploy

echo "→ Starting API on ${HOST:-0.0.0.0}:${PORT:-3001}..."
exec node dist/index.js
