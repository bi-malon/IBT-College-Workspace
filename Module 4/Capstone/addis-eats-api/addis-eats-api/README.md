# Addis Eats Backend

Food-delivery REST API for Addis Ababa, built with Node.js and Nest.js (TypeScript, strict mode).

## Run it

```bash
npm install
npm run start:dev        # http://localhost:3000/api   (pretty logs)
```

Swagger docs: http://localhost:3000/docs (disabled when `NODE_ENV=production`).
The full contract is also exported in `openapi.json`.

Optional environment variables: `PORT`, `LOG_LEVEL` (default `info`), `API_KEY` (if set, every request needs an `x-api-key` header), `APP_URL` (link used in emails).

## What it has

| Area | Endpoints |
|---|---|
| Restaurants | `GET /api/restaurants` (`?area=`), `GET /api/restaurants/open`, `GET /api/restaurants/:id`, `POST /api/restaurants` |
| Dishes | `GET /api/dishes` (`?restaurantId=`), `GET /api/dishes/:id`, `POST /api/dishes`, `GET /api/restaurants/:id/dishes` |
| Orders | `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders`, `PATCH /api/orders/:id/status` |

- **Validation:** DTOs with class-validator, nested lines, custom validators (TeleBirr phone, santim amounts, cross-field rules).
- **Errors:** one global filter; every error has `statusCode`, `message`, `path`, `timestamp`, `requestId`. Unexpected errors are a generic 500 and the detail goes only to the log. See `docs/api-standard.md` and `STATUS_CODES.md`.
- **Business rules:** orders are priced on the server (money is whole santim); the order status follows a fixed state machine (409 on an illegal move).
- **Logging:** structured JSON (pino), a `requestId` on every line, secrets and phone numbers redacted.
- **Email:** order confirmation (HTML + plain text) behind a `MailerService` interface; the development mailer writes the HTML to `./tmp/mail`. Sent off the request path, once per order.
- **Storage:** in-memory repositories behind interfaces, so a database can replace them without touching the services.

## Check it

```bash
npm run test:e2e         # 25 tests
npm run build && npm run check:logs   # logging and /docs checks against a running build
npm run start:dev        # then, in another terminal:
./run-all.sh             # the 13 bad requests, compared with expected.md
```

`requests.http` has a ready-made request for every endpoint.
