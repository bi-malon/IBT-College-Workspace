#!/usr/bin/env bash
# Usage: ./run-all.sh [host]   (server must be running: npm run start:dev)
# Sends the twelve bad requests (+ the exercise-1 thirteenth), compares every status with
# expected.md and checks that each error body has the same five fields and no stack trace.
HOST="${1:-http://localhost:3000/api}"
HERE="$(cd "$(dirname "$0")" && pwd)"
J='Content-Type: application/json'
FAIL=0
OUT="$(mktemp)"

expected() { awk -F'|' -v n="$1" '$2+0==n+0 && $2 ~ /[0-9]/ {gsub(/ /,"",$3); print $3}' "$HERE/expected.md"; }

check() { # number, description, method, path, [body]
  local n="$1" desc="$2" method="$3" path="$4" body="${5:-}"
  local code
  if [ -n "$body" ]; then
    code=$(curl -s -o "$OUT" -w '%{http_code}' -X "$method" "$HOST$path" -H "$J" -d "$body")
  else
    code=$(curl -s -o "$OUT" -w '%{http_code}' -X "$method" "$HOST$path")
  fi
  local want; want="$(expected "$n")"
  local ok="PASS"
  [ "$code" = "$want" ] || ok="FAIL(status)"
  for f in statusCode message path timestamp requestId; do
    grep -q "\"$f\"" "$OUT" || ok="FAIL(missing $f)"
  done
  grep -qiE 'stack| at [A-Za-z_.<>]+ \(|node_modules' "$OUT" && ok="FAIL(stack trace)"
  [ "$ok" = "PASS" ] || FAIL=1
  printf '%-2s %-14s got %s want %s  %s\n' "$n" "$ok" "$code" "$want" "$desc"
}

GOOD_LINE='{"dishId":1,"quantity":2}'
ORDER() { # restaurantId, extra-json-fields, lines
  echo "{\"customer\":\"Abebe\",\"phone\":\"0912345678\",\"restaurantId\":$1,\"area\":\"Bole\",\"lines\":$2$3}"
}

check 01 "bad area"               POST /restaurants '{"name":"Test","area":"Adama"}'
check 02 "unknown field"          POST /restaurants '{"name":"Test","area":"Bole","id":99}'
check 03 "id is not a number"     GET  /restaurants/abc
check 04 "bad phone prefix"       POST /orders "{\"customer\":\"Abebe\",\"phone\":\"0812345678\",\"restaurantId\":1,\"area\":\"Bole\",\"lines\":[$GOOD_LINE]}"
check 05 "line without dishId"    POST /orders "$(ORDER 1 '[{"quantity":2}]')"
check 06 "empty lines"            POST /orders "$(ORDER 1 '[]')"
check 07 "scheduled, no time"     POST /orders "$(ORDER 1 "[$GOOD_LINE]" ',"isScheduled":true')"
check 08 "duplicate dish"         POST /orders "$(ORDER 1 '[{"dishId":1,"quantity":1},{"dishId":1,"quantity":2}]')"
check 09 "restaurant 99"          POST /orders "$(ORDER 99 "[$GOOD_LINE]")"
check 10 "restaurant closed"      POST /orders "$(ORDER 3 '[{"dishId":5,"quantity":1}]')"
check 11 "dish not on menu"       POST /orders "$(ORDER 1 '[{"dishId":3,"quantity":1}]')"

# 12 needs an order that is already DELIVERED: create one and walk it there.
ID=$(curl -s -X POST "$HOST/orders" -H "$J" -d "$(ORDER 1 "[$GOOD_LINE]")" | sed -E 's/.*"id":([0-9]+).*/\1/')
for s in PREPARING ON_THE_WAY DELIVERED; do
  curl -s -o /dev/null -X PATCH "$HOST/orders/$ID/status" -H "$J" -d "{\"status\":\"$s\"}"
done
check 12 "DELIVERED -> PENDING"   PATCH "/orders/$ID/status" '{"status":"PENDING"}'
check 13 "price above ceiling"    POST /dishes '{"restaurantId":1,"name":"Gold","priceSantim":999999999}'

rm -f "$OUT"
[ "$FAIL" = 0 ] && echo "ALL MATCH expected.md" || { echo "MISMATCH"; exit 1; }
