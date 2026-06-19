#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/../.."

echo "→ Installing dependencies..."
pnpm install --frozen-lockfile

echo "→ Building API and workspace dependencies..."
pnpm turbo run build --filter=@milacart/api

echo "→ Generating Prisma client..."
pnpm --filter @milacart/api exec prisma generate

echo "✓ API build complete"
