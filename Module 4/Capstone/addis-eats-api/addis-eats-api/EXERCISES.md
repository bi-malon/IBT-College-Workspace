# Day 58 exercises

## 1. The thirteenth bad request
`POST /api/dishes` with `{ "restaurantId": 1, "name": "Gold", "priceSantim": 999999999 }`.
Before the fix the dish DTO only had `@IsInt() @Min(1)`, so this was accepted with **201** (a dish costing 9,999,999.99 ETB).
Fix: the dish price now uses `@Validate(IsSantimConstraint)`: integer, 1 to 10,000,000, with a message a person can act on. It is request #13 in `expected.md` and `run-all.sh` and answers **400**.
**Section: 2, Custom validators.** It is decidable from the request alone (so it is not a business rule in the service) and it is a shape rule on one field (so it is not a cross-field rule).

## 2. `@IsTeleBirrNumber` everywhere
The regex and the message live once, in `src/common/validators/is-telebirr-number.ts`. The only DTO that carries a phone number today is `CreateOrderDto` (I added `phone` to it so the validator has a real home; the Payment DTO arrives on Day 61 and should use the same decorator). The e2e test sends four bad numbers (`0812345678`, `251912345678`, `09123456789`, `0912 345 678`) and asserts the message is identical each time: `phone must be a TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx`.

## 3. `enableImplicitConversion: true`
Two requests that pass with it on and fail with it off:

| Request | Implicit **off** | Implicit **on** |
|---|---|---|
| `POST /restaurants` with `"isOpen": "false"` | 400 `isOpen must be a boolean value` | **201, stored `isOpen: true`** (`Boolean("false")` is `true`) |
| `POST /dishes` with `"priceSantim": "100"` | 400 (not a number) | **201, stored `priceSantim: 100`** |

The first is the worse one: the caller said "false" and the restaurant was saved as open. Turned off again; `@Type()` is used only on query fields.

## 4. RFC 9457 Problem Details: would I adopt it?
Yes, but I would do it now rather than later. RFC 9457 defines one JSON shape for HTTP errors (`type`, `title`, `status`, `detail`, `instance`, plus any extension members) under the media type `application/problem+json`. Our five fields map onto it almost one to one: `statusCode` -> `status`, `message` -> `detail`, `path` -> `instance`, and `timestamp` and `requestId` become extension members; we would add a `type` URI per domain error and a short `title`, and put validation messages in an `errors` extension. The cost today is small: change `translate()` and the body builder in one filter, `docs/api-standard.md`, `expected.md`, and teach the one frontend that reads `message` to read `detail`. The cost grows with every client we add (the content type changes too), and standard tooling and client libraries already understand the shape. The price is a little more ceremony per error and having to choose and maintain `type` URIs.

## 5. A second filter with `@Catch(HttpException)` only
I registered both filters in each order and sent a request that raises a Nest `HttpException` (`GET /restaurants/abc`) and one that raises a domain error (`GET /restaurants/99`).

- `useGlobalFilters(all, httpOnly)`: the `HttpException` was answered by `HttpOnlyFilter` and the client got `{ handledBy, message }`, losing `statusCode`, `path`, `timestamp` and `requestId`. The domain error still went to `AllExceptionsFilter`.
- `useGlobalFilters(httpOnly, all)`: `AllExceptionsFilter` answered both, and `HttpOnlyFilter` never ran.

Answer: the five-field contract stops reaching the client for every Nest-raised error (validation, bad ids, unknown routes). Order matters because when more than one filter matches an exception, the **last one registered wins**, so a narrow filter registered after the catch-all silently takes over and a narrow filter registered before it is dead code.
