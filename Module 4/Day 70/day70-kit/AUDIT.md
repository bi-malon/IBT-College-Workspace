# AUDIT.md — Day 70 integration audit

Counts from `bash scripts/audit.sh`. Before = before any fix, After = on the final commit.
Not every hit is a defect: a `console.log` in a seed script is fine; a TODO with a name and reason is a decision.

| # | Shape | Check | Before | After | Note on every non-zero |
|---|-------|-------|:------:|:-----:|------------------------|
| 1 | Sprawl | `process.env` outside config | | 0 | |
| 2 | Sprawl | `localhost` in src | | 0 | |
| 3 | Residue | TODO / FIXME / XXX | | | e.g. "2 TODOs, each with owner + reason, kept" |
| 4 | Residue | `console.log` | | 0 | e.g. "1 in seed.ts, intentional" |
| 5 | Residue | `ApiKeyGuard` | | 0 | Removed (Day 61) |
| 6 | Contradiction | Forbidden / NotFound exceptions | | | State the single rule: "stranger's resource → 404" |
| 7 | Contradiction | `HttpException` outside filters | | | |
| 8 | Duplication | santim / `/ 100` / `toFixed(2)` | | | One money formatter lives in ___ |
| 9 | Structure | `forwardRef` | | 0 | |
| 10 | Structure | `@Public` routes | | | List them and why each is public |
| 11 | Structure | `@Cron` methods | | | Each runs once |
| 12 | Structure | Routes mapped at startup | | | |

## Decisions taken during the audit
- 403 vs 404: ___ (matches `api-standard.md`: yes/no)
- Money: integers (santim) everywhere
- Collections: `Page<T>` everywhere
- Gateway errors: one shape, documented in `events.md`
- Redis down: ___ (Day 68 decision, written down)
