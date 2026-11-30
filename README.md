# WebWatch

WebWatch is a small uptime-monitoring platform. Users create an account, add a public website or API, and track downtime and recovery after WebWatch verifies a failure with retries.

**Live:** https://webwatch.site

## Current MVP

- Email/password accounts with an HTTP-only session cookie
- Cloudflare D1 storage, no external database
- Automatic 5, 10, or 15-minute checks, run by the Worker's own Cron Trigger
- Three attempts before declaring downtime
- Downtime incidents and recovery detection
- Resend email alerts, with optional Slack alert delivery via OAuth
- Pause, resume, delete, and check-now actions
- 1/7/30-day check history, incident history, and uptime percentage
- SSRF protection for local, private, and reserved destinations, including redirect validation and DNS address pinning
- Responsive React dashboard
- Dodo Payments for $1/month per monitored website (currently disabled — `BILLING_ENABLED=false`)

## Architecture

```text
Browser
  |
  v
Cloudflare Worker ("webwatch")
  |-- Workers Assets ---- React + Vite static build (Frontend/dist)
  |-- /api/* and /health ---- Worker request handler
  |-- Cron Trigger (*/5 * * * *) ---- runs due monitor checks
  v
Cloudflare D1 ("webwatch")
```

One Worker does everything: it serves the built frontend, answers the API, and runs its own five-minute Cron Trigger to check due monitors — there is no separate scheduler process or external database.

## Deploy

Prerequisites: a Cloudflare account with `webwatch.site` added as a zone (nameservers pointed at Cloudflare), and `npx wrangler login` run once per machine.

1. Build the frontend into the Worker's assets directory:
   ```bash
   cd cloudflare-app && npm run build
   ```
2. Create the D1 database once (already created for production — skip if `wrangler.jsonc` already has a `database_id`):
   ```bash
   npx wrangler d1 create webwatch
   ```
   Copy the returned `database_id` into `cloudflare-app/wrangler.jsonc` under `d1_databases`.
3. Apply migrations to the remote database:
   ```bash
   npm run db:migrate   # wrangler d1 migrations apply webwatch --remote
   ```
4. Set the required secrets (never commit these — see below).
5. Deploy:
   ```bash
   npm run deploy   # builds the frontend, then wrangler deploy
   ```
6. In Cloudflare Dashboard → Workers & Pages → `webwatch` → Settings → Domains & Routes, attach your custom domain. Production already has `webwatch.site` attached via `wrangler.jsonc`'s `routes`.

### Secrets

Set with `npx wrangler secret put <NAME>` from `cloudflare-app/`:

| Secret | Purpose | Required? |
|---|---|---|
| `JWT_SECRET` | Signs session tokens | Yes |
| `PASSWORD_PEPPER` | Extra input to password hashing | Yes |
| `INTEGRATION_ENCRYPTION_KEY` | Encrypts stored Slack tokens | Yes |
| `RESEND_API_KEY` | Enables real email delivery | No — without it, `capabilities.accountEmails` reports `false` and alert email sending is skipped |
| `SLACK_CLIENT_SECRET` | Slack OAuth token exchange | No — only needed if Slack alerts are offered |
| `SLACK_WEBHOOK_URL` | Fallback/internal Slack notifications | No |
| `DODO_PAYMENTS_API_KEY` | Creates Dodo checkout sessions | No — only needed when `BILLING_ENABLED=true` |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Verifies Dodo payment webhooks | No — only needed when `BILLING_ENABLED=true` |

### Plain vars (in `cloudflare-app/wrangler.jsonc`, not secret)

`CLIENT_ORIGIN`, `ALERT_FROM`, `SLACK_CLIENT_ID`, `DODO_PAYMENTS_PRODUCT_ID`, `DODO_PAYMENTS_MODE`, `COOKIE_NAME`, `BILLING_ENABLED`.

### D1 migrations

Numbered SQL files in `cloudflare-app/migrations/` are applied in order with:

```bash
npx wrangler d1 migrations apply webwatch --remote    # production
npx wrangler d1 migrations apply webwatch             # local dev database
```

Add new schema changes as a new `000N_description.sql` file — do not edit already-applied migrations.

## Local development

```bash
npm install                 # installs all workspaces
cd cloudflare-app
npm run build                # builds Frontend into ../Frontend/dist
npx wrangler dev             # serves the Worker locally, including the cron handler
```

Trigger the local scheduled handler manually:

```bash
curl "http://localhost:8787/cdn-cgi/handler/scheduled"
```

To iterate on the frontend alone with hot reload:

```bash
cd Frontend && npm install && npm run dev
```

## Learning hub

`learning-hub/` contains WebWatch Academy, a separate React app that teaches this codebase milestone by milestone. It does not affect the product. Run it with `cd learning-hub && npm install && npm run dev`. See [learning-hub/README.md](learning-hub/README.md).

## API overview

### Public

- `GET /health`, `GET /api/health` — Worker and capability health
- `GET /api/health/ready` — readiness (D1 + cron)
- `POST /api/check` — one manual public-URL check
- `POST /api/auth/register` / `login` / `logout`
- `POST /api/auth/verify-email`, `forgot-password`, `reset-password`
- `GET /api/auth/me`
- `POST /api/monitors/verify-alert-email`
- `POST /api/webhooks/dodo` — verified Dodo payment events
- `GET /api/integrations/slack/callback` — Slack OAuth redirect

### Authenticated

- `GET /api/monitors`, `POST /api/monitors`
- `PATCH /api/monitors/:id`, `DELETE /api/monitors/:id`
- `POST /api/monitors/:id/check`
- `GET /api/monitors/:id/history?days=1|7|30`
- `GET /api/integrations`, Slack connect/update/disconnect
- `POST /api/billing/create-checkout`, `POST /api/billing/verify-session`

## Verification

```bash
npm test               # Backend unit tests (legacy/Backend)
cd cloudflare-app && npm run build   # confirms the frontend still builds into the Worker's assets
```

`cloudflare-app` has no dedicated unit test suite — behavior is verified by `npx wrangler dev` locally and by the production health/readiness endpoints after deploy.

## Legacy: pre-Cloudflare deployment

`legacy/Backend/` is the original Express + Prisma + PostgreSQL implementation that ran on Vercel at `webwatch-gamma.vercel.app`, before the move to a single Cloudflare Worker. It is **not deployed** and is **not** part of the running product — it's kept only because its Prisma setup is needed to connect to the old production Neon database and export the pre-migration users' emails, once Neon's usage quota resets. Do not run it as a service or point any live traffic at it.

The old Neon Postgres database currently returns "usage quota exceeded" and cannot be queried. Its data was never migrated to D1 — the Cloudflare app started with a clean D1 schema and only has accounts created after the Cloudflare launch.
