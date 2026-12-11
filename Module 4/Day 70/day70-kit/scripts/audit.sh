#!/usr/bin/env bash
# Day 70 audit: twelve greps. Run from the repo root.
# Usage: bash scripts/audit.sh | tee audit-before.txt   (later: audit-after.txt)
cd "$(dirname "$0")/.." || exit 1
count() { # label, expected, command
  local n; n=$(eval "$3" 2>/dev/null | wc -l | tr -d ' ')
  printf '%-4s %-48s %5s   (expect %s)\n' "$1" "$2" "$n" "$4"
}
echo "== SPRAWL =="
count 1  "process.env outside config"      "grep -rn 'process\.env' src/ | grep -v config" 0
count 2  "localhost in src"                "grep -rn 'localhost' src/" 0
echo "== RESIDUE =="
count 3  "TODO/FIXME/XXX"                  "grep -rnE 'TODO|FIXME|XXX' src/" "decide each"
count 4  "console.log"                     "grep -rn 'console\.log' src/" 0
count 5  "ApiKeyGuard (Day 61: delete)"    "grep -rn 'ApiKeyGuard' src/" 0
echo "== CONTRADICTION =="
count 6  "Forbidden/NotFoundException"     "grep -rnE 'ForbiddenException|NotFoundException' src/" "consistent"
count 7  "HttpException outside filters"   "grep -rn 'HttpException' src/ | grep -v filters" "review"
echo "== DUPLICATION =="
count 8  "money formatting (santim,/100,toFixed)" "grep -rnE 'santim|/ 100|toFixed\(2\)' src/" "review"
echo "== STRUCTURE =="
count 9  "forwardRef"                       "grep -rn 'forwardRef' src/" 0
count 10 "@Public routes"                   "grep -rn '@Public' src/" "intentional"
count 11 "@Cron methods"                    "grep -rn '@Cron' src/" "each once"
count 12 "route Mapped lines (run app once)" "(npm run start 2>&1 & sleep 12; kill \$! ) | grep Mapped" "know the number"
