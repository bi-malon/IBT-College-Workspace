# Day 70 Integration Kit — Addis Eats API

Copy these files into your repo on a `day-70` branch:

    git checkout -b day-70

| Kit file                          | Copy to repo as                  | What you do                                   |
|-----------------------------------|----------------------------------|-----------------------------------------------|
| scripts/audit.sh                  | scripts/audit.sh                 | Run it BEFORE fixing anything                 |
| AUDIT.md                          | AUDIT.md                         | Fill in before/after counts and notes         |
| docs/INVENTORY.md                 | docs/INVENTORY.md                | Fill the "Owning file" column                 |
| docs/MODULE_GRAPH.md              | docs/MODULE_GRAPH.md             | Add your hand-drawn photo + madge comparison  |
| src/config/*                      | src/config/*                     | Replace scattered process.env usage           |
| .env.example                      | .env.example                     | Check against your real keys                  |
| src/app.module.providers.example.ts | (copy the providers block)     | Paste into app.module.ts, in this order       |
| src/seed/seed.ts                  | src/seed/seed.ts                 | Adapt the marked "ADAPT" lines to your repos  |
| README.template.md                | README.md                        | Fill in, then verify with a clean clone       |
| GAPS.md                           | GAPS.md                          | Replace examples with YOUR five real gaps     |
| scripts/clean-clone-test.sh       | scripts/clean-clone-test.sh      | THE marked criterion — run it last            |
| docs/DEMO_SCRIPT.md               | docs/DEMO_SCRIPT.md              | Rehearse twice, timed                         |

Order of work: 1) audit.sh  2) fix debt  3) config  4) app.module  5) seed
6) README + GAPS  7) clean-clone-test.sh  8) rehearse demo.

Install what the config module needs:

    npm i @nestjs/config joi
    npm i -D madge

Everything marked ADAPT or "replace" depends on your code, which I could not see.
