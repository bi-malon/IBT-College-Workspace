# Day 65 kit — Email & Notifications

Work on a `day-65` branch:  `git checkout -b day-65`

## 1. Install
    npm i handlebars @nestjs/config

## 2. Copy
Copy `src/notifications/` into your repo's `src/` (delete `format-etb.ts` if you already have Day 52's formatEtb, and fix the two imports).
Import `NotificationsModule` in `OrdersModule`, and wire the call using `docs/orders.service.snippet.ts`.

## 3. Ship the templates in the build (otherwise `dist/` has no .hbs files)
In `nest-cli.json`:
    "compilerOptions": { "assets": [{ "include": "notifications/templates/**/*", "watchAssets": true }] }

## 4. Gitignore
    echo "tmp/" >> .gitignore

## 5. Optional env (add to .env.example / your Joi schema)
    MAILER_DRIVER=console     # console | broken
    MAIL_OUT_DIR=./tmp/mail
    APP_URL=http://localhost:5173

## 6. Check the six things
    npm test                                  # 8 specs cover items 2–5 below
1. Rendered HTML opens and reads correctly  -> place an order, open `./tmp/mail/*.html` in a browser
2. Text version carries every fact           -> spec "renders HTML and text carrying the same facts"
3. No log line holds a full address          -> spec "masks the address in logs"
4. Broken mailer, POST /orders still 201     -> `MAILER_DRIVER=broken`, then docs/prove-broken-mailer.sh
5. orderPlaced twice sends once              -> spec "calling orderPlaced twice sends once"
6. ./tmp is gitignored                       -> `git check-ignore tmp/mail`

I could not see your Order/User types: map them in `docs/orders.service.snippet.ts`.
