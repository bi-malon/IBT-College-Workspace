#!/usr/bin/env bash
# The demonstration worth doing: broken mailer, order still returns 201.
# 1) Start the app with:  MAILER_DRIVER=broken npm run start:dev
# 2) TOKEN=<access token>  BODY='{"restaurantId":1,"items":[{"dishId":1,"quantity":1}]}'  bash docs/prove-broken-mailer.sh
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST http://localhost:3000/orders \
  -H "Authorization: Bearer ${TOKEN:?set TOKEN}" -H "Content-Type: application/json" \
  -d "${BODY:?set BODY to your create-order JSON}"
echo "Expect HTTP 201 above, and 'notification order-confirmed:<id> failed' in the app log."
