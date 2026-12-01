> ⚠️ **Pricing changed (Dec 2026): there is no free plan any more.** Starter is $5/year for 2 websites, Pro is $10/year for 5 websites (yearly auto-renew via Dodo Payments). Early users keep 1 site free. The drafts below still describe the old free plan, so rewrite every "free plan / no card / $1" line before posting.

# Other launch drafts

Files only — nothing here has been posted. Review and edit before using any of it;
fill in the bracketed placeholders (account handles, exact dates) yourself.

---

## Reddit

### r/SideProject

**Title:** I built a free uptime monitor because I kept finding out my own sites were down from users, not from me

**Body:**

Hey r/SideProject — wanted to share something I've been building for the last couple months: [WebWatch](https://webwatch.site), a free website/API uptime monitor.

The problem I kept running into: a side project would go down, and I'd find out hours later from a user, or not at all. So WebWatch checks your site every 5, 10, or 15 minutes and emails you the moment it goes down — and again the moment it's back.

A few things I cared about getting right:
- **No false alarms.** It retries a failing check 3 times before it calls it downtime. The first version I used for myself kept emailing me over single dropped packets, which trained me to ignore it — exactly the opposite of what I wanted.
- **Free plan that's actually usable**, not a trial. 1 website, 5-minute checks, email alerts, no card required, no expiry.
- **Two free tools that don't need an account**: an [instant down-checker](https://webwatch.site/tools/website-down-checker/) and an [uptime % → downtime calculator](https://webwatch.site/tools/uptime-calculator/).

It's a solo build, runs on Cloudflare Workers + D1 (no servers for me to maintain). Would love feedback, especially the "this is broken" kind — I'm the only one running it.

webwatch.site

---

### r/webdev

**Title:** Built a lightweight uptime monitor (Cloudflare Workers + D1) — free tier is actually free, sharing in case it's useful

**Body:**

Sharing a side project in case it's useful to anyone here: [WebWatch](https://webwatch.site) — checks a website or API on a schedule (5/10/15 min), retries 3x before declaring it down, and emails you on downtime and recovery.

Technical bits that might interest this sub:
- Entirely on Cloudflare Workers + D1, no origin server to manage. Cron Trigger does the scheduled checks.
- SSRF protection on the check target (blocks private/local/reserved addresses) since it's accepting arbitrary user-submitted URLs.
- The retry-before-alert logic specifically exists to cut down false positives from one-off network blips — happy to talk through the design if anyone's building something similar.

Free tier: 1 site, 5-min checks, email alerts, no card. Also shipped two free tools with no login needed — a [down-checker](https://webwatch.site/tools/website-down-checker/) and an [uptime calculator](https://webwatch.site/tools/uptime-calculator/).

Feedback (bugs especially) welcome — solo maintainer here.

---

## Indie Hackers

**Title:** Launched WebWatch — a free uptime monitor, built solo on Cloudflare Workers + D1

**Body:**

Hey IH — launching [WebWatch](https://webwatch.site) today, a small uptime monitor I built after one too many "hey is your site down?" DMs.

**What it does:** checks your website or API every 5/10/15 minutes, emails you the moment it goes down (after 3 failed retries, to avoid false alarms) and again when it recovers. 30-day uptime %, incident history, response-time chart.

**Why free, and why 1 site:** I wanted the free tier to be something people would actually keep using, not a 14-day trial — so it's 1 website, 5-minute checks, email alerts, permanently free, no card. A paid tier (more sites + Slack alerts, $1/mo) is planned but not live yet.

**Stack:** Cloudflare Workers + D1 for the whole thing — no servers, scales to zero cost at zero traffic.

**What's next:** validating whether people actually want the $1/mo tier before building out billing further, and watching what the free tools (a [down-checker](https://webwatch.site/tools/website-down-checker/) and an [uptime calculator](https://webwatch.site/tools/uptime-calculator/), both no-login) do for organic traffic.

Happy to answer anything about the build, the Cloudflare-only architecture, or the decision to keep the free tier genuinely free.

---

## Product Hunt

**Tagline (max ~60 chars):** Know the second your site goes down

**Description:**

WebWatch is a free uptime monitor for your website or API. It checks every 5, 10, or 15 minutes and emails you the moment something breaks — and again the moment it's fixed. Retries 3 times before alerting, so you don't get paged over one dropped packet. Free plan covers 1 site with email alerts, no card required. Built solo on Cloudflare Workers + D1.

**First comment (post as the maker, right after it goes live):**

Hey PH 👋 Maker here.

I built WebWatch because I kept finding out my own side projects were down from users instead of from a monitor. Wanted something that was actually free (not a trial), didn't spam me over network blips, and didn't need me to run a server.

A couple of details I'm proud of:
- It retries a failing check 3 times before calling it downtime — cut false alarms down a lot compared to the first version I hacked together for myself.
- The whole thing runs on Cloudflare Workers + D1. No servers, no scaling concerns, no hosting bill at low traffic.
- Free tier is 1 site, 5-min checks, email alerts — permanently, not a trial countdown.

Also shipped two small free tools that don't need an account: an [instant "is this site down" checker](https://webwatch.site/tools/website-down-checker/) and an [uptime % → downtime-minutes calculator](https://webwatch.site/tools/uptime-calculator/).

Would love feedback — especially bug reports, since it's just me maintaining this. Ask me anything about the build!

---

## Hacker News — "Show HN"

**Title:** Show HN: WebWatch – a free uptime monitor that retries before alerting

**Text (first post):**

I built WebWatch (https://webwatch.site) after getting tired of finding out my own side projects were down from users instead of a monitor.

It checks a website or API every 5, 10, or 15 minutes and emails on downtime and recovery. The one design decision I'd call out: it retries a failing check up to 3 times before declaring an outage, specifically to avoid alerting on a single dropped packet. The first version I built for myself didn't do this and trained me to ignore its emails within a week.

It's a Cloudflare Worker + D1, nothing else — no origin server, Cron Trigger does the scheduled checks, D1 stores accounts/monitors/checks/incidents. SSRF protections on the check target since it accepts arbitrary user-submitted URLs (blocks private/local/reserved address ranges, validates redirects).

Free plan is 1 site, 5-minute checks, email alerts, no card, not a trial. A paid tier (more sites, Slack alerts) is planned but billing isn't live yet.

Also added two tools with no login needed: a one-off down-checker (https://webwatch.site/tools/website-down-checker/) and an uptime % → downtime calculator (https://webwatch.site/tools/uptime-calculator/).

Happy to go deep on the Workers/D1 architecture, the retry/alerting design, or anything else — genuinely want the HN-style "here's what's wrong with this" feedback.

---

## Free SaaS / startup directories to submit to

General notes before submitting anywhere:
- Use the same one-line tagline everywhere ("Know the second your site goes down") for consistency.
- Only claim what's true today: free 1-site plan, no paid tier live yet, solo-built, Cloudflare Workers + D1.
- Several of these ask for a logo — use the WebWatch mark (`Frontend/public/favicon.svg` or the og-image assets) rather than making a new one.

| # | Directory | URL |
|---|---|---|
| 1 | BetaList | https://betalist.com |
| 2 | Product Hunt | https://www.producthunt.com |
| 3 | Indie Hackers (Products) | https://www.indiehackers.com/products |
| 4 | SaaSHub | https://www.saashub.com |
| 5 | AlternativeTo | https://alternativeto.net |
| 6 | StartupStash | https://startupstash.com |
| 7 | Launching Next | https://launchingnext.com |
| 8 | Fazier | https://fazier.com |
| 9 | Uneed | https://www.uneed.best |
| 10 | Microlaunch | https://microlaunch.net |
| 11 | SideProjectors | https://www.sideprojectors.com |
| 12 | Tiny Startups | https://www.tinystartups.com |
| 13 | There's An AI For That (if positioning any AI angle later) | https://theresanaiforthat.com |
| 14 | SaaSworthy | https://www.saasworthy.com |
| 15 | GetApp / Capterra (free vendor listing) | https://www.getapp.com |

Submit a handful at a time rather than all 15 in one day — most of these have manual review queues and staggering submissions means a steadier trickle of referral traffic instead of one noisy spike.
