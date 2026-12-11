# Status codes in the Addis Eats API (Exercise 2)

A 4xx means the caller can fix it by sending something different. A 5xx means the problem is ours.
Nothing here returns a 500 on purpose.

## Restaurants

| Endpoint | Code | Exactly what causes it |
|---|---|---|
| `GET /api/restaurants` | 200 | Always on success; returns an array (possibly empty). |
| | 400 | `?area=` is not Bole, Kazanchis, Piassa or Megenagna (`@IsIn(AREAS)` fails). Unknown query params are also rejected (`forbidNonWhitelisted`). |
| `GET /api/restaurants/open` | 200 | Always; array of restaurants with `isOpen: true`. |
| `GET /api/restaurants/:id` | 200 | A restaurant with that id exists. |
| | 400 | `:id` is not a whole number, e.g. `/abc` (`ParseIntPipe`). |
| | 404 | `:id` is a number but no restaurant has it (`RestaurantNotFoundError` -> filter). |
| `POST /api/restaurants` | 201 | Body passes validation and the name is not taken. |
| | 400 | Malformed JSON; `name` missing or not 2-80 chars; `area` not one of the four; `isOpen` not a boolean; any field not in the DTO, including `id`. |
| | 409 | Body is valid but a restaurant with that name already exists (case-insensitive). |

## Dishes

| Endpoint | Code | Exactly what causes it |
|---|---|---|
| `GET /api/dishes` | 200 | Always on success; array. |
| | 400 | `?restaurantId=` is not an integer >= 1. |
| `GET /api/dishes/:id` | 200 | Dish exists. |
| | 400 | `:id` is not a whole number. |
| | 404 | No dish has that id. |
| `POST /api/dishes` | 201 | Valid body and the restaurant exists. |
| | 400 | Malformed JSON; `restaurantId` missing / not an integer >= 1; `name` missing or not 2-80 chars; `priceSantim` missing, not an integer, or < 1; unknown field. |
| | 422 | Body is well formed and valid, but `restaurantId` points at a restaurant that does not exist. |
| `GET /api/restaurants/:id/dishes` | 200 | Restaurant exists (array may be empty). |
| | 400 | `:id` is not a whole number. |
| | 404 | No restaurant has that id. |

## Why 422 for a dish with a missing restaurant

- Not 404: the URL the caller used (`/dishes`) exists; what is missing is something *inside the body*.
- Not 409: nothing in the current state clashes with the request, it just refers to something absent.
- Not plain 400: the request is syntactically valid and passes every DTO rule. 422 Unprocessable Entity says exactly that: understood, but semantically unacceptable.
- 400 is also defensible if your instructor prefers the smaller set of codes in the course table. Pick one and be ready to say why.

## Orders (Day 58)

| Endpoint | Code | Exactly what causes it |
|---|---|---|
| `POST /api/orders` | 201 | Valid body; restaurant exists and is open; every dish exists and is on that restaurant's menu. Total is computed by the server. |
| | 400 | Bad phone (not a TeleBirr number), empty `lines`, a line without `dishId` or with `quantity` outside 1-20, the same `dishId` twice, `isScheduled: true` without a future `scheduledFor`, any unknown field (including `totalSantim`). |
| | 404 | `restaurantId` does not exist, or a `dishId` does not exist (checked in that order). |
| | 409 | The restaurant exists but is closed. |
| | 422 | A dish exists but belongs to a different restaurant. |
| `GET /api/orders/:id` | 200 / 400 / 404 | Found / `:id` not a number / no such order. |
| `PATCH /api/orders/:id/status` | 200 | Legal transition (PENDING -> PREPARING -> ON_THE_WAY -> DELIVERED, or CANCELLED from PENDING / PREPARING). |
| | 400 | `status` is not one of the five values. |
| | 404 | No such order. |
| | 409 | Legal value, illegal move from the current state (e.g. DELIVERED -> PENDING). |

Any unexpected error: **500** with `"Internal server error"`; the real message is only in the server log.
