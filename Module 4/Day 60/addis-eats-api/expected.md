# Expected answers: twelve bad requests

Every error body carries the same five fields: `statusCode`, `message`, `path`, `timestamp`, `requestId`.
`run-all.sh` reads the status column below and fails if any request answers differently.

| # | Status | Bad request | Rule | Section |
|---|--------|-------------|------|---------|
| 01 | 400 | `POST /restaurants` with `area: "Adama"` | `@IsIn(AREAS)` | 1 Validation at the edge |
| 02 | 400 | `POST /restaurants` with an extra `id` field | `forbidNonWhitelisted` | 1 |
| 03 | 400 | `GET /restaurants/abc` | `ParseIntPipe` | 1 |
| 04 | 400 | `POST /orders` with phone `0812345678` | `@IsTeleBirrNumber` | 2 Custom validators |
| 05 | 400 | `POST /orders` with a line missing `dishId` (message names `lines.0.dishId`) | `@ValidateNested` + `@Type` | 1 |
| 06 | 400 | `POST /orders` with `lines: []` | `@ArrayNotEmpty` | 1 |
| 07 | 400 | `POST /orders` with `isScheduled: true` and no `scheduledFor` | cross-field `ScheduledNeedsTime` | 2 |
| 08 | 400 | `POST /orders` listing the same dish on two lines | cross-field `NoDuplicateDishes` (my own) | 2 |
| 09 | 404 | `POST /orders` for restaurant 99 | guard 1: existence | 4 Business rules |
| 10 | 409 | `POST /orders` for restaurant 3 (closed) | guard 2: state | 4 |
| 11 | 422 | `POST /orders` for restaurant 1 with dish 3 (belongs to Kategna) | guard 3: relationship | 4 |
| 12 | 409 | `PATCH /orders/:id/status` DELIVERED -> PENDING | status machine | 4 |
| 13 | 400 | `POST /dishes` with `priceSantim: 999999999` (exercise 1) | `IsSantimConstraint` ceiling | 2 |

Request 13 is the "thirteenth": before the santim constraint the dish DTO only checked `@IsInt @Min(1)`,
so a price of 9,999,999.99 ETB was accepted (HTTP 201). The fix is a custom validator, so it belongs to
**section 2, Custom validators**.
