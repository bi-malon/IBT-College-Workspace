#!/usr/bin/env bash
# THE marked criterion: a clean clone reaches a green newman run.
# Usage: bash scripts/clean-clone-test.sh <git-repo-url-or-local-path>
set -euo pipefail
REPO="${1:?give the repo url or path}"
DIR=/tmp/clean-clone-$$
rm -rf "$DIR" && git clone "$REPO" "$DIR" && cd "$DIR"
git checkout day-70 2>/dev/null || true
cp .env.example .env
echo ">> Edit /tmp secrets now if your schema requires real values (e.g. JWT_ACCESS_SECRET >= 32 chars)."
docker compose up -d redis
npm ci                       # fails => lockfile not committed
npm run seed && npm run seed # second run fails => seed not idempotent
npm run start:dev > /tmp/clean-app.log 2>&1 &
APP=$!
trap 'kill $APP 2>/dev/null || true' EXIT
for i in $(seq 1 30); do curl -sf http://localhost:3000/docs >/dev/null && break || sleep 1; done
npm run test:api             # newman: expect exit 0
echo "CLEAN CLONE PASSED"
