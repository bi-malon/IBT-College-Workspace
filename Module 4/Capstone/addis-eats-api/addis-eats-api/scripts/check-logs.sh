#!/usr/bin/env bash
# Usage: npm run build && npm run check:logs
# Starts the compiled app, sends requests carrying an authorization header, an x-api-key
# and a phone number, then checks the output (the Day 60 "before you push" list).
cd "$(dirname "$0")/.." || exit 1
PORT=3055
BASE="http://localhost:$PORT/api"
LOG="$(mktemp)"
SECRET_KEY="sk_live_abc123SECRET"
SECRET_TOKEN="Bearer topsecret-token-xyz"
PHONE="0912345678"
FAIL=0

start() { # env assignments...
  env "$@" PORT=$PORT node dist/main.js >"$LOG" 2>&1 &
  PID=$!
  for _ in $(seq 1 40); do curl -s -o /dev/null "http://localhost:$PORT/api/restaurants" -H "x-api-key: $SECRET_KEY" && return 0; sleep 0.25; done
  echo "server did not start"; cat "$LOG"; exit 1
}
stop() { kill "$PID" 2>/dev/null; wait "$PID" 2>/dev/null; }
say() { printf '%-6s %s\n' "$1" "$2"; if [ "$1" = "FAIL" ]; then FAIL=1; fi; return 0; }

# ---------- JSON logs at debug, with an API key configured ----------
start LOG_LEVEL=debug API_KEY="$SECRET_KEY" NODE_ENV=staging
H=(-H "Authorization: $SECRET_TOKEN" -H "x-api-key: $SECRET_KEY" -H 'Content-Type: application/json')
curl -s -o /dev/null -X POST "$BASE/orders" "${H[@]}" -H 'x-request-id: req-check-001' \
  -d "{\"customer\":\"Abebe Bekele\",\"phone\":\"$PHONE\",\"restaurantId\":1,\"area\":\"Bole\",\"lines\":[{\"dishId\":1,\"quantity\":2}]}"
curl -s -o /dev/null -X PATCH "$BASE/orders/1/status" "${H[@]}" -H 'x-request-id: req-check-002' -d '{"status":"DELIVERED"}'
curl -s -o /dev/null "$BASE/restaurants?area=Bole" "${H[@]}" -H 'x-request-id: req-check-003'
curl -s -o /dev/null "$BASE/restaurants" -H 'x-request-id: req-check-004'          # no key: 401
curl -s -o /dev/null -X POST "$BASE/orders" "${H[@]}" -d '{"customer":"A"}'        # 400, generated id
sleep 0.5; stop

python3 - "$LOG" <<'PY' || FAIL=1
import json, sys, collections
lines = [l for l in open(sys.argv[1]).read().splitlines() if l.strip()]
bad = []
objs = []
for l in lines:
    try: objs.append(json.loads(l))
    except Exception: bad.append(l)
ok = True
def say(status, msg):
    global ok
    print(f"{status:6} {msg}")
    if status == "FAIL": ok = False
say("PASS" if not bad else "FAIL", f"every line is one JSON object ({len(objs)} lines, {len(bad)} not JSON)")
by = collections.defaultdict(list)
for o in objs:
    if 'requestId' in o: by[o['requestId']].append(o)
first = by.get('req-check-001', [])
msgs = [o.get('msg') for o in first]
say("PASS" if len(first) >= 2 and 'order created' in msgs else "FAIL",
    f"request req-check-001 produced {len(first)} lines sharing one requestId: {msgs}")
second = by.get('req-check-002', [])
say("PASS" if any(o.get('msg') == 'illegal status transition refused' and o.get('level') == 40 for o in second) else "FAIL",
    "illegal transition logged at warn (level 40) with the same requestId as its completion line")
levels = sorted({o['level'] for o in objs if o.get('context') or 'msg' in o})
say("PASS" if {20, 30, 40} <= set(levels) else "FAIL", f"levels present: {levels} (20=debug 30=info 40=warn)")
gen = [o for o in objs if o.get('res', {}).get('statusCode') == 400 and o.get('requestId') not in (None, '')]
say("PASS" if gen else "FAIL", "a request with no x-request-id still gets a generated requestId")
PY

for secret in "$SECRET_KEY" "topsecret-token-xyz" "$PHONE"; do
  if grep -q "$secret" "$LOG"; then say FAIL "found '$secret' in the log output"; else say PASS "grep finds no '$secret'"; fi
done
grep -q '\[redacted\]' "$LOG" && say PASS "[redacted] markers are present (redaction ran)" || say FAIL "no [redacted] marker: redaction did not run"

# ---------- level comes from LOG_LEVEL ----------
start LOG_LEVEL=warn API_KEY="$SECRET_KEY" NODE_ENV=staging
curl -s -o /dev/null "$BASE/restaurants" -H "x-api-key: $SECRET_KEY"; sleep 0.3; stop
if grep -q '"level":30' "$LOG"; then say FAIL "LOG_LEVEL=warn still wrote info lines"; else say PASS "LOG_LEVEL=warn writes no info lines"; fi

# ---------- /docs: on outside production, off in production ----------
start LOG_LEVEL=info NODE_ENV=staging
CODE=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/docs"); stop
[ "$CODE" = 200 ] && say PASS "/docs is served outside production (HTTP $CODE)" || say FAIL "/docs gave HTTP $CODE outside production"
start LOG_LEVEL=info NODE_ENV=production
CODE=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/docs"); stop
[ "$CODE" = 404 ] && say PASS "/docs is unavailable in production (HTTP $CODE)" || say FAIL "/docs gave HTTP $CODE in production"

rm -f "$LOG"
[ "$FAIL" = 0 ] && echo "ALL CHECKS PASSED" || { echo "SOME CHECKS FAILED"; exit 1; }
