#!/usr/bin/env bash
set -euo pipefail
BASE_URL="${BASE_URL:-http://localhost:3000}"
created=$(curl -fsS -X POST "$BASE_URL/api/logs" -H 'Content-Type: application/json' -d '{"task":"Smoke test","minutes":15,"energy":"Steady"}')
id=$(printf '%s' "$created" | sed -E 's/.*"id":([0-9]+).*/\1/')
printf 'created: %s\n' "$created"
curl -fsS "$BASE_URL/api/logs" >/dev/null
curl -fsS -X PUT "$BASE_URL/api/logs/$id" -H 'Content-Type: application/json' -d '{"task":"Smoke test updated","minutes":20,"energy":"High"}' >/dev/null
curl -fsS -o /dev/null -w 'delete status: %{http_code}\n' -X DELETE "$BASE_URL/api/logs/$id"
printf 'CRUD smoke test passed.\n'
