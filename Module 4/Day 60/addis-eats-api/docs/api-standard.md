# Addis Eats API standard

## Error body (five fields, every error, every status)

```json
{
  "statusCode": 404,
  "message": "Restaurant 99 not found",
  "path": "/api/restaurants/99",
  "timestamp": "2026-12-12T08:30:00.000Z",
  "requestId": "r-1"
}
```

| Field | Meaning |
|---|---|
| `statusCode` | The HTTP status, repeated so a client that only kept the body still has it. |
| `message` | A sentence for a person, or an array of sentences for validation (`lines.0.dishId must be ...`). Never a stack trace, path or query. |
| `path` | The URL the caller requested. |
| `timestamp` | ISO 8601, UTC, when the error was produced. |
| `requestId` | Echo of the `x-request-id` header, or one the server generated. Also sent back as the `x-request-id` response header. |

_Updated on Day 58 from three error fields to five._

## Status code mapping (`AllExceptionsFilter.translate`)

| Raised | Status | Meaning |
|---|---|---|
| `HttpException` (pipes, malformed JSON, unknown route) | its own status | Nest's own errors, passed through. |
| `DomainError` kind `not_found` | 404 | The thing asked for does not exist. |
| `DomainError` kind `conflict` | 409 | Well formed, but current state refuses it (duplicate name, closed restaurant, illegal status move). |
| `DomainError` kind `invalid_reference` | 422 | Well formed, but points at something that is absent or does not fit (missing restaurant, dish not on the menu). |
| anything else | 500 | Generic `"Internal server error"`. The detail goes to the log at error level only. |

When a new domain error arrives (for example `PaymentDeclinedError` on Day 61) exactly two places change:
`translate()` in `src/common/all-exceptions.filter.ts`, and this file.

## Where each kind of rule lives

| Kind | Example | Lives in | Answers |
|---|---|---|---|
| Format | phone matches the TeleBirr pattern | DTO | 400 |
| Cross-field | `scheduledFor` required when `isScheduled` | DTO | 400 |
| Business rule | the dish belongs to that restaurant | service | 422 or 409 |
| Invariant | an order cannot go DELIVERED -> PENDING | service | 409 |

## Money

Whole santim everywhere. `IsSantimConstraint`: integer, 1 to 10,000,000 (100,000 ETB). Totals are computed on the server from dish prices and are never accepted from a client.
