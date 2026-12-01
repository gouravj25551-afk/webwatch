> ⚠️ **Pricing changed (Dec 2026): there is no free plan any more.** Starter is $5/year for 2 websites, Pro is $10/year for 5 websites (yearly auto-renew via Dodo Payments). Early users keep 1 site free. The drafts below still describe the old free plan, so rewrite every "free plan / no card / $1" line before posting.

# X launch threads

Three alternative threads to choose from. All written in first person as the
solo builder (me). Pick one, don't post all three. Casual indie-maker tone,
no hype language, no invented numbers — every claim matches what the product
actually does today.

---

## Thread A — "built this because I needed it"

**1/**
I kept finding out my side projects were down from users, not from me.

So I spent the last couple months building WebWatch — a free uptime monitor that actually tells you in time.

webwatch.site

**2/**
What it does, in one line: checks your website or API every 5 minutes, and emails you the moment it goes down. And again the moment it's back up.

**3/**
The part I cared about most: not spamming you. One flaky request isn't downtime. WebWatch retries 3 times before it calls it an outage and alerts you.

Way fewer false alarms than the first version I built for myself.

**4/**
You get:
– 5/10/15-min checks
– 30-day uptime %
– incident history
– response-time chart
– email alerts

All free for 1 site. No card.

**5/**
Also shipped two small free tools while I was at it, no account needed for either:
– "is my site down right now" checker
– an uptime % → downtime calculator (what does 99.9% actually mean in minutes)

**6/**
It's a Cloudflare Worker + D1 under the hood — no servers for me to babysit, which was the whole point of building it this way.

**7/**
If you've got a side project, a portfolio, or a small client site that goes down without you knowing — give it a shot: webwatch.site

Feedback (especially "this broke" feedback) very welcome, I'm the only one maintaining it.

---

## Thread B — "the indie-hacker problem" framing

**1/**
Every indie hacker has had this moment: someone DMs you "hey is your site down?" and you had no idea.

I got tired of that, so I built WebWatch.

webwatch.site

**2/**
It's an uptime monitor. Checks your site every 5 minutes, emails you the second something breaks — and the second it's fixed. That's it, that's the pitch.

**3/**
Free tier is actually usable, not a 14-day trial in disguise: 1 website, 5-minute checks, email alerts, no credit card. Permanently.

**4/**
I retried failed checks 3x before alerting because the first version I used for myself kept crying wolf over one dropped packet. Way calmer now.

**5/**
Threw in two free tools too, zero signup needed:
→ website-down checker (paste a URL, get a real answer)
→ uptime % to downtime-minutes calculator

**6/**
Built solo, runs on Cloudflare Workers + D1. If your side project has ever gone down without you knowing, this is for you: webwatch.site

Would genuinely love bug reports — I'm one person running this.

---

## Thread C — short & punchy, demo-first

**1/**
Shipped: WebWatch — know the second your site goes down.

webwatch.site

**2/**
Up → down → recovered, in real time. (That's the actual landing page demo, not a mockup.)

**3/**
Free: 1 site, 5-min checks, email alerts, no card.
Coming soon: more sites + Slack alerts for $1/mo.

**4/**
Also built two free tools, no login:
– is-my-site-down checker
– uptime % → downtime calculator

**5/**
Solo build, Cloudflare Worker + D1, no servers. Try it, break it, tell me what's wrong: webwatch.site

---

# Standalone follow-up tweets (one per day, next week)

Space these out — don't post two in the same day. Pick based on what's actually true that day (e.g., only post the uptime-calculator one if it's getting any traction).

1. "Small thing I added to WebWatch: you can check if any website is down right now without creating an account. webwatch.site/tools/website-down-checker/"

2. "Question I get a lot: what does '99.9% uptime' actually mean in real downtime minutes? Made a calculator for it: webwatch.site/tools/uptime-calculator/ (spoiler: 99% → 99.9% is a 10x difference, not a rounding error)"

3. "Wrote up why a monitor shouldn't alert you on the first failed check: webwatch.site/guides/website-down-alerts-by-email/ — one blip isn't an outage, and crying wolf trains you to ignore real ones."

4. "If you've ever seen a 502 vs a 504 and had no idea which one meant 'your code crashed' vs 'something upstream is just slow' — wrote the whole breakdown here: webwatch.site/guides/5xx-server-errors-explained/"

5. "Reminder that WebWatch's free plan is actually free forever — 1 site, 5-min checks, email alerts, no card, no trial countdown. webwatch.site"
