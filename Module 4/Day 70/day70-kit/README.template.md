# Addis Eats API

<One paragraph: what this is and who it is for. E.g. "A food-delivery backend for Addis Ababa restaurants,
customers and couriers, built with Nest.js. Money is stored as integer santim.">

## Requirements
- Node 20
- Docker (for Redis)

## Getting started
```bash
cp .env.example .env            # then set the two JWT secrets (>= 32 chars)
docker compose up -d redis
npm ci
npm run seed
npm run start:dev
```
API: http://localhost:3000  ·  Docs: http://localhost:3000/docs

## Accounts (created by `npm run seed`, password `Passw0rd!Demo`)
| Email | Role | Notes |
|-------|------|-------|
| almaz@example.et | customer | Has PENDING and PREPARING orders |
| dawit@example.et | customer | Has ON_THE_WAY and DELIVERED orders |
| kebede@example.et | courier | |
| yod@example.et | restaurant | Owns restaurant id 1 |
| staff@addiseats.et | staff | |

## Testing
```bash
npm run test        # unit + policy specs
npm run test:api    # Newman collection against a running app (expect exit 0)
```

## Architecture
<Paragraph + paste docs/MODULE_GRAPH.md diagram. Mention: global guards order (throttle → JWT → roles),
one exception filter, repository interfaces over in-memory storage.>

## Decisions
- **404 over 403** for another user's resource — do not reveal it exists. (api-standard.md)
- **Integer santim** for money — no floating point.
- **`Page<T>`** for every collection response.
- **Catch-and-log** over failing an order when notification/mail fails.
- **Redis down:** <your Day 68 decision>

## Known gaps
See [GAPS.md](./GAPS.md).
