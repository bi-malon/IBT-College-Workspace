# Known gaps

Five real entries beat twenty. Each says: what is missing, why, what it affects, when it is addressed.
The five below are the examples from the reading sheet — REPLACE them with the ones true of YOUR repo.

1. **No database.** In-memory repositories sit behind the interface; Module 5 replaces them.
   Affects: data is lost on restart. Addressed: Module 5.
2. **Refresh-token revocation is per-device only; no global logout.**
   Why: scoped out for time. Affects: a stolen device token can't be killed everywhere. Addressed: accepted for now.
3. **Orphan sweep is scheduled but untested above ~50 files.**
   Affects: unknown behaviour at scale. Addressed: Day 7_ / accepted.
4. **No integration tests.** Policy specs and the Newman collection only.
   Affects: wiring bugs are caught only by the collection. Addressed: Module 5.
5. **Rate-limit counters are in memory.** Three instances would give three times the limit; Redis storage not wired.
   Addressed: Day 7_.

## Triage for Days 72–74
**Will fix:** ___
**Will NOT fix (and why):** ___
