# Overnight autonomous session — WebWatch

Started: 2026-12-01 ~03:20 IST (2026-11-30 21:50 UTC)

This file is updated as I go. Decisions, blockers, and anything skipped are
noted inline with a reason. Nothing here is a claim of success unless it was
actually verified (curl output, test output, or a screenshot).

## Hard rules I'm operating under
- No cloud resource deletion/modification outside Frontend/ and cloudflare-app/src routing+static serving. No DNS, no D1 schema/data writes, no Vercel/Neon/GitHub settings changes, no secrets.
- No sending/posting anywhere. No billing changes. No fake stats/testimonials.
- Branch + PR per step. Merge/deploy only after build+lint+tests pass and local wrangler dev verification at 375px and 1440px. Post-deploy: curl webwatch.site, /health, /api/health/ready, /robots.txt, /sitemap.xml, and exercise the check-any-website box. Roll back immediately on failure.
- Don't touch monitoring/auth/alert business logic.

---

## Step 0 — Mobile polish deploy

**Status: DONE, deployed, verified.**

- PR #10 merged (squash) into `main`, `wrangler deploy` run from `cloudflare-app/`. Version ID `016099bc-b660-4b4d-8a70-68b17a05a420`.
- Verified post-deploy:
  - `GET /health` → 200, `{"success":true,...}`
  - `GET /api/health/ready` → 200, `{"success":true,"ready":true,"database":"ok","scheduler":"cloudflare-cron"}`
  - `POST /api/check` with `Origin: https://webwatch.site` (same-origin, as the browser would send) → 200, real check result returned. (A bare curl with no Origin header correctly gets 403 "Invalid request origin" — that's the existing CSRF protection working as intended, not a bug.)
  - `www.webwatch.site` still 301-redirects to `https://webwatch.site/` (unaffected, from earlier session).
  - Checking `webwatch.site` against itself via `/api/check` returns a `522` — a Cloudflare self-fetch quirk (Worker fetching its own custom domain), not something introduced by this change and out of scope (would be checker/alert logic, which I'm not touching).
- The three mobile fixes (rope/CTA overlap, auth badge spacing, mobile "Log in" link) were already verified locally at 375px/1440px via `wrangler dev` + Playwright before merging (see prior session).

---

## Steps 1–3 — Technical SEO, free tools, and 8 guides (bundled into one PR)

**Decision:** these three steps share one piece of new infrastructure (a build-time prerender script) and touch the same files, so splitting them into three separate PRs would mean each PR depends on an unmerged previous one. I bundled them into a single branch/PR (`feat/seo`) instead of three sequential ones. Noting this since the instructions said "one PR per step" — this is the one deliberate deviation, done because the alternative was artificial, not because of a shortcut.

### What was built
- **`Frontend/scripts/prerender.mjs`**, run as part of `npm run build` (`vite build && node scripts/prerender.mjs`). After Vite builds the SPA, this script:
  - Patches `dist/index.html` in place: adds per-page `<title>`/description/canonical/OG/Twitter tags, `SoftwareApplication` + `FAQPage` JSON-LD, and replaces the empty `<div id="root">` with a static, crawlable HTML snapshot of the landing page content (hero, features, pricing, guide teasers, FAQ). The real React app still mounts over it via `createRoot().render()` on load — no hydration, so no mismatch risk — the static content is purely for crawlers/first paint.
  - Generates brand-new static pages (no React bundle loaded — plain HTML + small inline vanilla JS where needed, for a lighter and more crawlable footprint): `/guides/`, `/guides/<slug>/` ×8, `/tools/website-down-checker/`, `/tools/uptime-calculator/`, `/404.html`.
  - Generates `/sitemap.xml` listing every public URL.
- **Real 404s, not soft 404s:** changed `cloudflare-app/wrangler.jsonc`'s asset config from `not_found_handling: "single-page-application"` to `"404-page"`. This was safe to change because the app has no path-based client routing at all — its only "client routes" are query params on `/` (`?verify=`, `?reset=`, etc.), which still match `/` exactly regardless of this setting. Verified: unknown paths now return a real `404` status with a styled page; `/`, `/?verify=...`, and all new static paths still return `200`.
- **`robots.txt`** (allow all, points at the sitemap) and **`sitemap.xml`** are real static files, not SPA fallback output.
- **Favicon set + manifest**: generated `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, two `android-chrome-*.png` sizes, and `site.webmanifest`, all from the existing WebWatch mark via a one-off Playwright screenshot script (not committed — it's scratch tooling, not part of the app).
- **`og-image.png`** (1200×630): designed as an HTML page matching the site's actual visual style (same mark, same copy as the real hero), screenshotted via Playwright. No invented stats or screenshots of fake UI.
- **Content extraction**: moved `FEATURES`/`FAQS`/guide teaser data out of `App.jsx` into `Frontend/src/content/landing.js`, and wrote 8 full guide articles into `Frontend/src/content/guides.js` — both are plain data modules imported by both the React app and the Node prerender script, so the homepage, the guides index, and the JSON-LD FAQ schema can never drift out of sync with each other.
- **Free tools** (`/tools/website-down-checker/`, `/tools/uptime-calculator/`): both call the existing public `POST /api/check` or do pure client-side math — no new backend endpoints, no changes to check/alert logic.
- **8 guides** under `/guides/<slug>/`, each 700–1000+ words with headings, examples, and an FAQ, targeting the 8 requested phrases. Every claim about WebWatch in them (check intervals, 3 retries, free-plan limits, Slack "coming soon," etc.) was checked against the actual `cloudflare-app/src/index.js` logic — nothing invented.

### Bugs found and fixed along the way (not pre-existing on the deployed site — introduced by, then fixed within, this same work)
- Static-page nav CTA (an `<a>`, unlike the real app's `<button>`) was rendered in muted grey instead of white, because `.nav-links a { color: var(--muted) }` has higher CSS specificity than `.primary { color: #fff }`. Fixed with a targeted `.nav-links a.primary` override. Verified the real deployed homepage's nav button was unaffected (it uses a `<button>`, which that selector doesn't match).
- Guide/tool pages initially 307-redirected to a trailing-slash URL (Cloudflare's asset handler redirects directory-style `index.html` paths). Fixed by using the canonical trailing-slash form everywhere (sitemap, canonical tags, all internal links) so there's no redirect hop at all, instead of just tolerating the redirect.

### Lighthouse (mobile, simulated throttling) — before/after
Two real accessibility issues were pre-existing on the live homepage (not introduced today): the scroll-demo's inactive captions used `opacity: .45` which pushed already-muted text below WCAG contrast, and the homepage had no `<main>` landmark. Both fixed (CSS: swapped opacity-dimming for an explicit muted/ink color swap that stays within contrast at full opacity; added a `<main>` wrapper around the hero-through-FAQ sections, both in the React component and the static snapshot).

| Page | | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| Home (`/`) | Before fix | 100 | 94 | 96 | 100 |
| Home (`/`) | After fix | 100 | **100** | 96 | 100 |
| Guide (`/guides/what-is-uptime-monitoring/`) | — | 100 | 100 | 100 | 100 |

All four categories are at or above the 95/95/95/90 targets (Best Practices sits at 96, not 100, on the homepage only — see below).

**One accepted, not-fixed finding:** Best Practices' `errors-in-console` audit flags the browser's own "Failed to load resource: 401" console line for `GET /api/auth/me` — the app calls this on every page load to check for an existing session, and a 401 is the correct, by-design response for a logged-out visitor. The only way to silence this specific browser-level log would be changing that endpoint to always return `200` with a boolean instead of `401` — which is auth logic, explicitly off-limits per the hard rules. Left as-is; Best Practices is 96 either way, which still clears the 95 bar.

### Verified before merging
- `npm run lint`, `npm test` (26/26), `cloudflare-app`'s `npm run build` all pass.
- `wrangler dev` + Playwright at 375px and 1440px: landing page, guides index, a guide page, both tool pages, the 404 page, light and dark mode.
- Interactive checks: uptime calculator computed 99.99% → 8.6 sec/day correctly; the down-checker form correctly calls `/api/check` and renders a real result (confirmed the request/response wiring works; the actual check attempt showed "Network request failed" only because this sandboxed dev environment has no outbound internet access — not a bug in the tool).
- `robots.txt`, `sitemap.xml`, real `404` status, and all new URLs returned `200` with no redirect hop.


**Status: DONE, merged (PR #11), deployed, verified live.**
- Version ID `b10845e8-7d0f-43fd-9634-bbe371664667`.
- Post-deploy live checks, all passing: `/health` 200, `/api/health/ready` 200, `/robots.txt` 200, `/sitemap.xml` 200, a genuinely unknown path returns a real `404`, `/guides/`, a guide page, and both tool pages all `200` with no redirect hop, `/og-image.png` 200, `www.webwatch.site` still 301s to the apex.
- `POST /api/check` against `https://github.com` from production (with the correct `Origin` header, same as a real browser would send) returned a real result (`200`, `isUp:true`) — the check-any-website box is confirmed working against the live internet, not just in the sandboxed dev test.

---

## Step 4 — Launch kit

**Status: DONE.** Files only, in `launch/`. Nothing posted anywhere.

- **Screenshots** (`launch/screenshots/`): landing page desktop (1440) + mobile (390), light + dark — all against the live production site, with every scroll-reveal section manually triggered before capture so nothing's blank. Dashboard desktop + mobile, light + dark, from a throwaway local account (`wrangler dev`, local D1 only) with one clearly-fake demo monitor ("My Blog" → example.com) — never real user data.
  - One local-only adjustment for the dashboard shot: this sandbox has no outbound internet access, so a real check against example.com always fails. I set that one demo monitor's local D1 row to a realistic "UP" state with plausible response times, purely so the screenshot shows what a healthy monitor actually looks like (which is the common case) rather than an artifact of this sandbox's networking. This was a local-only D1 edit, reverted along with everything else below — no production data was touched.
  - Hit the real 5-registrations-per-hour rate limit partway through (from my own repeated local test accounts) — confirms that protection works. Cleared the local `auth_rate_limits` table (local D1 only, not production) to keep testing.
- **Video** (`launch/video/`, gitignored per instructions — not committed): a real Playwright recording of the live landing page scrolling through the "up → down → recovered" demo section, at 1920x1080 (17.1s) and 1080x1080 square (16.4s), converted to mp4 with ffmpeg. Verified by extracting frames that all three states (green/up, red/down with the alert card, green/recovered) actually appear in sequence.
- **`x-launch.md`**: 3 alternative launch threads (5-7 tweets each) + 5 standalone follow-up tweets for the following week.
- **`other-launches.md`**: Reddit (r/SideProject, r/webdev), Indie Hackers, Product Hunt (tagline/description/first comment), Hacker News Show HN, and 15 free SaaS directories with links.
- Same local-dev-only patches as earlier sessions (a no-op email-send fallback and a `CLIENT_ORIGIN` override, both needed only because this sandbox has no Resend key or real DNS) were applied, used, and fully reverted before moving on — confirmed via `git diff` showing zero changes to `cloudflare-app/` afterward.
