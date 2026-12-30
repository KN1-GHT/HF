# Himalayan Fragrance API

Takes orders and newsletter sign-ups from the website, and gives staff a page to
work through them. Express 5, TypeScript and Postgres, with optional Redis.

## Run it

Needs Node 24. Without a `DATABASE_URL` it uses an embedded Postgres stored in
`.data/`, so there is nothing else to install.

```sh
npm install
npm run dev            # http://localhost:3000, staff page at /staff/
npm test
```

To make a staff account for the embedded database, stop the server and run
`node src/cli/create-staff.ts`.

Settings are listed in [.env.example](.env.example). `npm run dev` reads them from
`.env.local`, while `npm start` and `npm run staff:create` read `.env`. Keep the live
database's address out of `.env.local`, so trying things out never touches real orders.

## Endpoints

| Endpoint | Who | What |
| --- | --- | --- |
| `GET /api/health` | anyone | Checks the server and its database |
| `GET /api/account/google` | the website | The Google client id for the sign-in button |
| `POST /api/account/sign-in`, `/sign-out` | the website | Starts and ends a customer's session |
| `POST /api/account/refresh` | the website | Swaps a refresh token for a new pair of tokens |
| `POST /api/account/sign-out-everywhere` | customers | Ends their sessions on all devices |
| `GET /api/account` | customers | Their name, reward points and past orders |
| `POST /api/orders` | customers | Places an order |
| `POST /api/orders/track` | the website | Shows an order's progress to someone who knows its number and phone |
| `GET /api/stock` | the website | How many are left of whatever is nearly gone |
| `POST /api/newsletter` | the website | Subscribes an address |
| `POST /api/newsletter/unsubscribe` | the website | Removes an address |
| `POST /api/staff/login`, `/logout` | staff | Starts and ends a session |
| `GET /api/staff/me` | staff | The signed-in account and its permissions |
| `PUT /api/staff/me/password` | staff | Changes your own password |
| `GET /api/staff/orders?status=&search=&before=` | admin, fulfilment | Orders, newest first, 25 at a time |
| `GET /api/staff/orders/counts` | admin, fulfilment | How many orders have each status |
| `PATCH /api/staff/orders/:id` | admin, fulfilment | Changes an order's status |
| `GET`, `PUT /api/staff/stock` | admin, fulfilment | Lists the counted stock and sets a count |
| `GET /api/staff/sales` | admin | Sales today, in the last 7 days and this month |
| `GET /api/staff/subscribers` | admin | Newsletter addresses |
| `GET`, `POST /api/staff/accounts` | admin | Lists and adds staff accounts |
| `PUT /api/staff/accounts/:id/role`, `/password` | admin | Changes a role or resets a password |
| `DELETE /api/staff/accounts/:id` | admin | Removes an account |

Errors look like `{ "error": { "message": "…" } }`.

## Decisions worth knowing

- **The server sets the prices.** The browser sends perfume, size and quantity,
  plus the total it displayed. If that total differs from ours the order is
  refused, so nobody is charged a price they did not see. Prices come from
  `src/catalogue.json`, generated from the website's data by `npm run catalogue`
  in the project root. Deployment stops if the two have drifted apart.
- **Retrying is safe.** Each order carries an idempotency key with a unique
  constraint, so sending it twice returns the first order.
- **Order lines keep their own names and prices**, so later catalogue changes do
  not rewrite past orders.
- **Customers sign in with Google to order.** Google has already verified the
  address, so there are no passwords to store and no codes to email. The server
  checks Google's signature and that the credential was made for this shop.
- **A customer's session travels in the `Authorization` header.** The website is on
  another site, where browsers block our cookies, so it keeps the tokens itself.
  Customer and staff sessions are separate tables, and neither works for the other.
- **A device stays signed in with two tokens.** An access token goes with each
  request and lasts 15 minutes; a refresh token is swapped for a new pair after
  that. With "Remember me" the session ends 30 days after the last visit, and
  without it after one day, or when the tab closes. A refresh token is revoked once
  its replacement is used, not before, since a visitor may leave before the answer
  arrives. If a revoked one comes back it was copied, so the session ends.
- **Points are worked out, not stored.** A balance is what an account's
  delivered orders earned, less what its orders have spent, so cancelling an
  order corrects it without a second record to keep in step. Changing a rate
  therefore also changes what past orders earned.
- **Points have two rates.** Rs. 100 earns 7 points, each worth Rs. 1 as cashback.
  In the Points Bazaar the same Rs. 100 is worth 10 bazaar points, so a reward
  takes 7 points from the balance for every 10 it costs.
- **The premium box is an order line**, at one per order, so its price is kept with
  the order and it shows wherever the order does. `giftWrap` is only true on
  orders from when gift wrap was free.
- **Stock is counted only where the shop wants it.** A size without a count is
  always on sale. The last one cannot be sold twice, and a cancelled order puts
  its stock back.
- **Order alerts carry the order number and total only.** Customer details stay
  behind the staff sign-in.
- **Tracking needs the order number and the phone number together.** Getting either
  wrong gives the same answer, so order numbers cannot be tested. The reply never
  includes a name, address, email or phone number.
- **Sessions live in the database, not in tokens**, so signing out takes effect
  at once. Only a hash of each session token is stored.
- **Staff cookies are `HttpOnly`, `Secure`, `SameSite=Strict`** and prefixed
  `__Host-`. This is why the staff page is served from here rather than from the
  website: browsers block cookies between different sites.
- **Admins cannot demote or remove themselves**, so a slip cannot lock everyone
  out. Resetting a password or removing an account ends its sessions at once.
- **The staff page is plain JavaScript modules** in `public/`, with no build step
  or framework. It hides what an account may not use, but the server decides.
- **Redis holds rate limit counts only.** One server can count in memory; several
  need to share. If Redis fails, requests are let through, and the server starts
  without it. `render.yaml` sets up a free one, which Render limits to one per
  workspace.

## Deploy

[`render.yaml`](../render.yaml) describes the service for Render.

1. Create a Postgres database. Render's free one is deleted after 30 days, so use
   a host that keeps free databases, such as Neon, or a paid plan.
2. In Render, create a Blueprint from this repository and paste the database's
   connection string as `DATABASE_URL`. Tables are created on first start.
3. Put `DATABASE_URL` in `server/.env` on your computer and run
   `npm run staff:create` to make the first admin. For a Render database, use the
   internal URL in step 2 and the external one here, with `?sslmode=require` added
   to the end: connections from outside Render must be encrypted.
4. In the GitHub repository, add an Actions variable `VITE_API_URL` with the
   service's address, then run the Pages deployment.

A free Render service sleeps after 15 minutes without visitors and takes about a
minute to wake. The website wakes it by asking for the stock when it opens.

### Signing in with Google

1. In the [Google Cloud console](https://console.cloud.google.com/auth/clients), create
   an OAuth client of the type "Web application".
2. Under "Authorized JavaScript origins" add `https://kn1-ght.github.io`,
   `http://localhost:5173` and `http://localhost`.
3. Under "Audience", publish the app, or only the test users you list can sign in.
4. Set the client id as `GOOGLE_CLIENT_ID` in Render, and in `.env.local` for
   development. It is public; the client secret is not used.

The server does not start in production without it, so set it before deploying.

### Order alerts

To get an email for each new order, create a [Resend](https://resend.com) account
and set `RESEND_API_KEY` and `ORDER_ALERT_EMAIL` in Render. Without a domain of
your own, Resend only delivers to the address you signed up with. Leave them empty
to turn alerts off.

### Emails to customers

Customers can get an email when they order and when it is dispatched. This needs a
domain of your own that Resend has verified. Set `ORDER_FROM_EMAIL` to an address on
it, along with `RESEND_API_KEY`, and mention Resend in the privacy policy
(`src/components/InfoPages.tsx`), since it will then handle their addresses.

### Client addresses

Rate limits are per IP address, which behind a proxy comes from a header that
`TRUST_PROXY_HOPS` tells Express how far to trust. After deploying, open
`/api/health` and find that request in the logs. If its `ip` is not your own
public address, raise the number by one and check again. Never set it higher than
needed, or callers can invent an address and avoid the limits.
