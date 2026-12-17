// Full-length guide articles, pre-rendered as static pages under /guides/<slug>.
// Every claim about WebWatch here must match the real product — no invented
// features, stats, or guarantees.

export const GUIDES = [
  {
    slug: 'what-is-uptime-monitoring',
    title: 'What Is Uptime Monitoring? A Plain-English Guide',
    description: 'Uptime monitoring explained: what it checks, how often, and why even small sites benefit from it. Includes how WebWatch does it.',
    datePublished: '2026-12-01',
    readingTime: '7 min read',
    html: `
<p>Uptime monitoring is the practice of automatically and repeatedly checking whether a website, API, or service is reachable and responding correctly — so that you find out about an outage from a robot, not from an angry customer email.</p>

<h2>What "uptime" actually measures</h2>
<p>At its core, an uptime check is simple: a program sends an HTTP request to a URL and looks at what comes back. If the response arrives within a reasonable time and the status code says success (anything in the 200–399 range), the check passes. If the request times out, the connection fails outright, or the server replies with an error status (400s or 500s), the check fails.</p>
<p>"Uptime" is then just the percentage of checks that passed over a given period — usually expressed as a number like 99.9%. A single failed check doesn't necessarily mean your site is "down" in any meaningful sense; a good monitor distinguishes between a one-off blip and a sustained outage before it decides to alert anyone.</p>

<h2>Why checks run on a schedule, not just once</h2>
<p>A website can be up at 2:00pm and down at 2:05pm. Servers crash, deployments go wrong, databases run out of connections, SSL certificates expire, DNS records get misconfigured — all without warning. The only way to catch these problems quickly is to check repeatedly, on a fixed interval, from somewhere other than the server itself (if the server is down, it obviously can't monitor itself).</p>
<p>WebWatch checks each monitored site every 5, 10, or 15 minutes, depending on what you choose per monitor. Shorter intervals catch problems sooner but mean more requests hitting your server; for most personal sites and small projects, 5 minutes is a good default.</p>

<h2>Why one failed check usually isn't an outage</h2>
<p>Networks are noisy. A single request can fail because of a transient blip between the monitor and your server, not because your server is actually broken. If a monitoring tool emails you on every single failed request, you'll quickly start ignoring its alerts — which defeats the purpose.</p>
<p>This is why WebWatch retries a failing check up to three times before it calls it downtime. Only after three consecutive failures does it open an incident and send an email. This cuts down on false alarms dramatically while still catching real outages within a few minutes.</p>

<h2>What good uptime monitoring tells you</h2>
<ul>
<li><strong>Is it up right now?</strong> A simple yes/no, refreshed every few minutes.</li>
<li><strong>How fast is it responding?</strong> Response time, tracked over time, so you can spot a site getting slower before it goes down entirely.</li>
<li><strong>What's the uptime percentage?</strong> A rolling 30-day uptime number, so you have evidence (for yourself, or for anyone asking) of how reliable the service actually is.</li>
<li><strong>When did it go down, and for how long?</strong> Incident history — a timestamped record of every outage, when it started, and when it resolved.</li>
<li><strong>Did someone find out in time?</strong> Alerting — getting a notification fast enough that you can respond before most users notice.</li>
</ul>

<h2>Who needs this</h2>
<p>Uptime monitoring isn't just for large companies with dedicated ops teams. A solo developer with one side project, a freelancer whose portfolio needs to be reachable when a client clicks a link, or a small business with a single webshop all have the same basic need: knowing about downtime before someone else tells you about it.</p>
<p>It's also useful for APIs, not just browser-facing websites — anything that returns an HTTP response can be checked the same way.</p>

<h2>How WebWatch fits in</h2>
<p>WebWatch is a small, focused uptime monitor: add a URL, pick a check interval, and get an email the moment something goes wrong and again the moment it recovers. Plans start at $5 a year for two websites, with 5-minute checks and email alerts. You can try a single check right now, without an account, using the <a href="/tools/website-down-checker">website down checker</a> tool.</p>

<h3>Frequently asked questions</h3>
<p><strong>Is 5-minute monitoring enough?</strong> For most personal and small-business sites, yes — it catches an outage within minutes rather than hours. High-traffic or revenue-critical services sometimes want 1-minute checks, but that's a different tier of monitoring than most small projects need.</p>
<p><strong>Does uptime monitoring prevent downtime?</strong> No — it tells you about downtime quickly so you can fix it faster. Prevention is a separate concern (good infrastructure, backups, testing).</p>
<p><strong>What's the difference between uptime monitoring and performance monitoring (APM)?</strong> Uptime monitoring answers "is it reachable, and how fast did it respond to one request?" APM tools go much deeper — tracing individual requests through your application code, database queries, and so on. Most small projects only need the former.</p>
`,
  },
  {
    slug: 'how-to-check-if-a-website-is-down',
    title: 'How to Check If a Website Is Down (Right Now)',
    description: 'Step-by-step ways to tell if a website is actually down for everyone, or just not loading for you — plus how to get notified automatically next time.',
    datePublished: '2026-12-01',
    readingTime: '6 min read',
    html: `
<p>A site won't load. Before you panic — or blame your own internet — here's how to actually figure out whether a website is down for everyone, or just being difficult for you.</p>

<h2>1. Try a different network</h2>
<p>Switch from Wi-Fi to mobile data, or vice versa. If the site loads fine on one network and not the other, the problem is almost certainly on your end — your router, your ISP, or a local DNS issue — not the website itself.</p>

<h2>2. Hard-refresh and clear the cache</h2>
<p>Browsers aggressively cache pages and DNS lookups. A hard refresh (Ctrl/Cmd + Shift + R) bypasses the page cache. If that doesn't help, try the site in a private/incognito window, which starts with a clean cache and no extensions that might be interfering.</p>

<h2>3. Run a one-off check from a server, not your own device</h2>
<p>The most reliable way to separate "down for me" from "down for everyone" is to check from a machine that isn't yours. A server-side check hits the site directly over the internet, with no local DNS cache, browser extension, or VPN in the way.</p>
<p>WebWatch's free <a href="/tools/website-down-checker">website down checker</a> does exactly this: paste in a URL and it makes a real HTTP request from WebWatch's own infrastructure, then shows you the actual status code and response time. No account needed for a one-time check.</p>

<h2>4. Read the error message carefully</h2>
<p>Browsers and servers usually tell you something useful if you look:</p>
<ul>
<li><strong>"This site can't be reached" / DNS_PROBE_FINISHED</strong> — a DNS problem. The domain isn't resolving to an IP address at all.</li>
<li><strong>A blank page that hangs, then times out</strong> — the server likely isn't responding; it could genuinely be down, or a firewall is silently dropping the connection.</li>
<li><strong>502 Bad Gateway / 503 Service Unavailable / 504 Gateway Timeout</strong> — the server (or a proxy in front of it) is up, but something behind it is failing. See our <a href="/guides/5xx-server-errors-explained">guide to 5xx errors</a> for what each one means.</li>
<li><strong>A certificate warning</strong> — the server is reachable, but its SSL/TLS certificate is expired, mismatched, or untrusted. This isn't the same as "down," but it will block most visitors just the same.</li>
</ul>

<h2>5. Check a third-party "is it down" site</h2>
<p>Independent status checkers that ping a URl from multiple global locations are useful for ruling out a regional outage or an ISP-level block, and for confirming other people are seeing the same problem — useful context before you escalate the issue.</p>

<h2>6. Stop checking manually — get notified automatically</h2>
<p>Manually checking a site every time you're worried doesn't scale, and it guarantees you'll find out about real outages late — usually from a user complaint. The fix is a monitor that checks on a fixed schedule and emails you the moment something actually breaks.</p>
<p>WebWatch checks your site every 5, 10, or 15 minutes, retries a failing check up to three times to rule out a one-off blip, and only then sends an email — see our guide on <a href="/guides/website-down-alerts-by-email">how down alerts work</a>. Plans start at $5 a year for two websites.</p>

<h3>Frequently asked questions</h3>
<p><strong>My site loads for me but my friend says it's down. What's going on?</strong> This usually points to DNS propagation (if you just changed name servers or an A record), a CDN edge location having an issue, or a regional network problem between your friend and the server. A server-side check from a third location — like WebWatch's down checker — helps confirm which it is.</p>
<p><strong>How do I tell if it's my server or my CDN/proxy (e.g. Cloudflare)?</strong> Check the error page style. A generic browser error usually means the request never reached any server at all (DNS or network issue). An error page branded by your CDN or reverse proxy (with a specific error code like 502 or 504) means the edge is up but your origin server behind it isn't responding correctly.</p>
<p><strong>Is a slow site the same as a down site?</strong> No. A site that eventually loads, just slowly, is a performance problem, not an outage — see our <a href="/guides/why-is-my-website-slow">guide to response time basics</a>.</p>
`,
  },
  {
    slug: 'free-website-uptime-monitor',
    title: 'Free vs. Cheap Website Uptime Monitors: What You Actually Get',
    description: 'What a useful uptime monitor needs, the catches that usually come with free plans, and why a few dollars a year can be the better deal.',
    datePublished: '2026-12-01',
    readingTime: '6 min read',
    html: `
<p>"Free uptime monitor" is a crowded search term, and a lot of what shows up is a trial that expires, a plan so limited it's barely usable, or a lead-gen page for an enterprise sales team. Here's what to actually look for, what free plans usually trade away, and where a low-cost monitor like WebWatch fits.</p>

<h2>What any uptime monitor needs to be worth using</h2>
<ul>
<li><strong>Real check intervals, not just hourly.</strong> A monitor that only checks once an hour can miss an entire short outage. Look for checks every 5 minutes or better.</li>
<li><strong>Actual alerting, not just a dashboard.</strong> If you have to log in to find out something is wrong, it's not monitoring. Email alerts are the minimum useful bar.</li>
<li><strong>Protection against false alarms.</strong> One failed request isn't an outage. A good monitor retries before it wakes you up.</li>
<li><strong>Enough history to matter.</strong> Past incidents and response times help you tell a one-off blip from a pattern.</li>
</ul>

<h2>The usual catches with free plans</h2>
<p>Checking a URL every few minutes, forever, costs real infrastructure, so free plans have to make it up somewhere. Common trade-offs:</p>
<ul>
<li><strong>Trials in disguise.</strong> "Free" for 14 days, then monitoring stops or a card gets charged.</li>
<li><strong>Slow checks.</strong> Free tiers often check every 15–60 minutes, so short outages slip through.</li>
<li><strong>Upsell pressure.</strong> Constant prompts to upgrade, or key features like alerts locked behind a paywall.</li>
<li><strong>Uncertain futures.</strong> Free products with no revenue get shut down or quietly degraded.</li>
</ul>
<p>None of that makes free monitors useless. But for a site you care about, a predictable, honest price is often worth more than a free plan with strings attached.</p>

<h2>Where WebWatch fits</h2>
<p>WebWatch isn't free, but it's priced to be an easy yes for small projects:</p>
<ul>
<li><strong>Starter: $5 a year</strong> for 2 websites.</li>
<li><strong>Pro: $10 a year</strong> for 5 websites, plus team alerts so up to 5 people get every alert.</li>
</ul>
<p>Both plans include:</p>
<ul>
<li>Checks every 5, 10, or 15 minutes, your choice per site.</li>
<li>Three retries before an outage is confirmed, to cut down on false alarms.</li>
<li>Email alerts when a site goes down and again when it recovers.</li>
<li>30-day uptime percentage, incident history, and a response-time chart.</li>
</ul>
<p>Plans renew yearly and can be cancelled anytime. Slack alerts are coming soon.</p>

<h2>Free tools, no account needed</h2>
<p>Some things are free: the <a href="/tools/website-down-checker/">website down checker</a> runs a single check instantly, and the <a href="/tools/uptime-calculator/">uptime calculator</a> turns any uptime percentage into real downtime minutes.</p>

<h3>Frequently asked questions</h3>
<p><strong>Does WebWatch have a free plan?</strong> No. Monitoring starts at $5 a year for 2 websites. The website down checker and uptime calculator are free to use without an account.</p>
<p><strong>Is it a subscription?</strong> Yes, plans renew once a year. You can cancel anytime from your billing page, and monitoring continues until the end of the year you paid for.</p>
<p><strong>Does WebWatch include SMS or phone call alerts?</strong> No, email is the alert channel today. Slack alerts are coming soon.</p>
`,
  },
  {
    slug: 'what-does-99-9-percent-uptime-mean',
    title: 'What Does 99.9% Uptime Actually Mean?',
    description: 'How uptime percentages translate into real downtime minutes per day, week, month and year — with a free calculator to check any percentage.',
    datePublished: '2026-12-01',
    readingTime: '5 min read',
    html: `
<p>Uptime percentages look reassuring — 99%, 99.9%, 99.99% — but they're easy to misjudge. The gap between 99% and 99.9% sounds tiny. In practice, it's the difference between a service that's down for hours a month and one that's down for minutes a year.</p>

<h2>The math behind the percentage</h2>
<p>An uptime percentage is just: (time the service was available) ÷ (total time in the period) × 100. Flip it around, and you get allowed downtime — the maximum time a service can be unavailable while still hitting that percentage over a given period.</p>

<h2>What common uptime figures mean, in real time</h2>
<table>
<tr><th>Uptime</th><th>Downtime per day</th><th>Downtime per month</th><th>Downtime per year</th></tr>
<tr><td>99%</td><td>~14.4 minutes</td><td>~7.3 hours</td><td>~3.65 days</td></tr>
<tr><td>99.5%</td><td>~7.2 minutes</td><td>~3.6 hours</td><td>~1.83 days</td></tr>
<tr><td>99.9%</td><td>~1.44 minutes</td><td>~43.8 minutes</td><td>~8.76 hours</td></tr>
<tr><td>99.95%</td><td>~43 seconds</td><td>~21.9 minutes</td><td>~4.38 hours</td></tr>
<tr><td>99.99%</td><td>~8.6 seconds</td><td>~4.4 minutes</td><td>~52.6 minutes</td></tr>
</table>
<p>These are approximate — exact figures depend on the number of days in the month in question. For an exact number for any percentage, use the <a href="/tools/uptime-calculator">uptime calculator</a>.</p>

<h2>Why the gap between 99% and 99.9% matters so much</h2>
<p>Going from 99% to 99.9% isn't a 0.9% improvement — it's a 10x reduction in allowed downtime (from about 7.3 hours a month to about 44 minutes). Going from 99.9% to 99.99% is another 10x reduction, down to about 4.4 minutes a month. Each additional "nine" costs roughly an order of magnitude more effort in redundancy, failover, and operational discipline to achieve — which is why vendors often charge more for higher SLA tiers.</p>

<h2>What uptime percentage actually requires</h2>
<p>Getting to 99% uptime mostly just requires avoiding careless mistakes — don't take the server down for maintenance during business hours, keep an eye on disk space and memory. Getting to 99.9% usually requires some redundancy (a second server, automated restarts, monitoring with fast alerts so a human responds quickly). Getting to 99.99% or beyond typically requires multi-region failover, extensive automation, and a team on call — the kind of infrastructure investment that only makes sense for large-scale, revenue-critical services.</p>
<p>For most personal sites and small projects, 99% to 99.9% is a realistic and respectable target — the goal isn't a perfect number, it's catching problems fast enough that downtime stays measured in minutes, not hours.</p>

<h2>How to measure your own uptime</h2>
<p>You can't know your real uptime percentage without monitoring — guessing based on how often you personally notice problems will always undercount, since most outages happen while you're not looking. WebWatch tracks a rolling 30-day uptime percentage for each monitored site automatically, calculated from actual check results, not estimates.</p>

<h3>Frequently asked questions</h3>
<p><strong>Is 99.9% uptime good for a small website?</strong> Yes — for a personal site, blog, or small project, 99.9% (under an hour of downtime a month) is a solid, achievable target.</p>
<p><strong>Do uptime percentages usually include planned maintenance?</strong> It depends on the provider's definition. Some SLAs exclude scheduled maintenance windows from the downtime calculation; WebWatch's uptime percentage is based purely on actual check results, with no exclusions.</p>
<p><strong>How is uptime percentage calculated over a rolling window vs. a calendar month?</strong> A rolling window (like "last 30 days") always reflects the most recent period, updating daily. A calendar-month figure resets on the 1st. Both are valid; rolling windows tend to be more useful for spotting recent trends.</p>
`,
  },
  {
    slug: 'how-to-monitor-an-api-endpoint',
    title: 'How to Monitor an API Endpoint for Uptime',
    description: 'Monitoring a JSON or REST API is almost the same as monitoring a website — here\'s what\'s different, what to watch for, and how to set it up.',
    datePublished: '2026-12-01',
    readingTime: '6 min read',
    html: `
<p>Monitoring an API endpoint works almost identically to monitoring a regular website — both are just HTTP requests — but there are a few extra things worth knowing before you set it up.</p>

<h2>The core idea is the same</h2>
<p>An uptime monitor doesn't care whether the URL it's checking renders HTML for a browser or returns JSON for a client application. In both cases, it sends a request and evaluates the response: did it arrive, how long did it take, and what status code came back? Any public HTTP or HTTPS endpoint that returns a 2xx–3xx response on success can be monitored the same way as a website.</p>

<h2>What's different about monitoring an API</h2>
<ul>
<li><strong>Authentication.</strong> Many APIs require an API key, bearer token, or session to return anything other than a 401/403. A basic uptime check hits the URL without credentials, so for authenticated endpoints you typically monitor a public health-check route instead (see below) rather than the authenticated business endpoints themselves.</li>
<li><strong>Method and body.</strong> Most monitoring tools, including WebWatch, check via a simple GET request. If your API's meaningful behavior only happens on POST/PUT with a specific body, a basic uptime check won't exercise that — it tells you the server is reachable, not that every endpoint behaves correctly.</li>
<li><strong>What counts as "success."</strong> Some APIs return a 200 status code even when the request logically failed (an error wrapped in a JSON body, like <code>&#123;"success": false&#125;</code>) rather than using proper HTTP status codes. If that's how your API is designed, a plain status-code check won't catch a logical failure — only a connectivity one.</li>
</ul>

<h2>The standard pattern: a dedicated health-check endpoint</h2>
<p>The most common and reliable approach is to add a small, unauthenticated route — often <code>/health</code> or <code>/status</code> — that does a lightweight check of the things that actually matter (can it reach the database? is a required external service reachable?) and returns a simple 200 on success or a 5xx on failure. This gives your uptime monitor one clean URL to watch, without needing credentials, and lets you encode real health logic server-side rather than relying on the monitor to guess.</p>
<p>WebWatch itself uses exactly this pattern: it exposes a public <code>/health</code> endpoint and a <code>/api/health/ready</code> readiness endpoint that checks the database and confirms the background scheduler has run recently, returning a 503 if either looks stale.</p>

<h2>Setting it up</h2>
<ol>
<li>Pick (or build) a public, unauthenticated URL that reflects real health — ideally your dedicated health-check route.</li>
<li>Add it as a monitor, choosing a check interval (5, 10, or 15 minutes).</li>
<li>Set an alert email, and decide whether you want to be notified on both downtime and recovery.</li>
<li>Let it run — you'll get an email the moment three consecutive checks fail, and another when it recovers.</li>
</ol>
<p>You can test a single endpoint right now with the <a href="/tools/website-down-checker">website down checker</a> — it works the same way for an API URL as it does for a homepage.</p>

<h2>What API monitoring won't catch</h2>
<p>A basic uptime check confirms reachability and response time, not correctness. It won't catch a bug that returns a 200 with the wrong data, a slow database query that only shows up under real traffic, or a regression in a specific authenticated endpoint. For that kind of coverage, you'd want integration tests or application performance monitoring (APM) — uptime monitoring is the first, cheapest layer, not the only one.</p>

<h3>Frequently asked questions</h3>
<p><strong>Can WebWatch send a POST request or custom headers to check my API?</strong> WebWatch's checks are plain GET requests against a public URL — the same mechanism used for websites. For endpoints that need a specific method, headers, or body, a public health-check route (GET, no auth) is the recommended way to expose monitorable status.</p>
<p><strong>Will monitoring my API trigger rate limits?</strong> A check every 5 minutes is a tiny, fixed load — far below typical rate limits — but if your health-check route shares a rate limiter with your real API traffic, it's worth excluding it or giving it its own generous allowance.</p>
<p><strong>Should I monitor every endpoint separately?</strong> Usually no. One well-designed health-check endpoint that reflects overall system health is more useful and far less noisy than monitoring dozens of individual routes.</p>
`,
  },
  {
    slug: 'website-down-alerts-by-email',
    title: 'Website Down Alerts by Email: How They Should Work',
    description: 'What makes a downtime alert useful instead of annoying: avoiding false alarms, what a good alert email should contain, and how WebWatch decides when to send one.',
    datePublished: '2026-12-01',
    readingTime: '6 min read',
    html: `
<p>An email alert is only useful if you can trust it. If a monitor cries wolf over every network blip, you'll start ignoring it — and then miss the one alert that actually mattered. Here's what separates a good downtime alert system from a noisy one.</p>

<h2>The problem with alerting on the first failed check</h2>
<p>A single failed HTTP request doesn't necessarily mean your server is down. It can mean a packet got dropped somewhere between the monitor and your server, a load balancer briefly rejected one connection during a deploy, or the monitor itself hit a timeout for reasons that have nothing to do with your site. If an alert fires on every one of these, most of your "downtime" emails will be false alarms, and you'll learn to skim past them — right up until the day one of them is real.</p>

<h2>Retries before alerting</h2>
<p>The standard fix is to retry before declaring an outage. WebWatch checks a URL, and if that check fails, retries up to three times in total before it concludes the site is actually down and sends an email. This filters out one-off network noise while still catching a real outage within the same check cycle — typically within a few minutes of it starting.</p>

<h2>What a useful downtime alert email should contain</h2>
<ul>
<li><strong>What went wrong</strong> — the HTTP status code, or the specific error (timeout, connection refused, DNS failure).</li>
<li><strong>When it started</strong> — the incident start time, not just "now."</li>
<li><strong>Which site</strong> — obvious in a single-site context, but essential once you're watching more than one.</li>
<li><strong>A matching recovery email</strong> — so you know when it's actually fixed, not just that it broke.</li>
</ul>
<p>An alert that just says "something is wrong" without any of that context forces you to go check manually anyway, which defeats half the point of automated monitoring.</p>

<h2>Recovery alerts matter as much as downtime alerts</h2>
<p>It's easy to focus entirely on the "it's down" email and forget the other half: knowing when it's back. Without a recovery alert, you either have to keep refreshing the dashboard yourself, or you just assume it fixed itself and never actually confirm it. A matching "it's back up" email closes the loop and gives you a clean incident duration — start time to resolution.</p>

<h2>How WebWatch handles this</h2>
<p>WebWatch retries a failing check up to three times before opening an incident, then emails the account's confirmed alert address the moment that incident opens, and again the moment the site responds normally and the incident resolves. You can choose, per monitor, whether to be notified on downtime, recovery, or both. Alert addresses go through a one-time confirmation step before any alerts are sent to them, so alerts can't be silently redirected to an address you don't control.</p>
<p>Every incident — and every alert sent for it, with its delivery status — is kept in the incident history for that monitor, so you have a record to refer back to, not just a one-time email you might have deleted.</p>

<h3>Frequently asked questions</h3>
<p><strong>Why didn't I get an alert for a 10-second blip?</strong> That's by design — WebWatch retries before declaring downtime, specifically to avoid alerting on brief, self-resolving blips. If an outage resolves within the retry window, no incident is opened.</p>
<p><strong>Can I turn off recovery alerts and only get downtime alerts?</strong> Yes — alert preferences (downtime, recovery, or both) are set per monitor.</p>
<p><strong>What if my alert email address is wrong or I stop checking it?</strong> WebWatch requires a one-time confirmation link before sending alerts to a given address, specifically so alerts don't silently go to an address no one is reading without at least one deliberate confirmation step.</p>
`,
  },
  {
    slug: '5xx-server-errors-explained',
    title: '5xx Server Errors Explained: 500, 502, 503, and 504',
    description: 'What each common 5xx status code actually means, whose infrastructure is responsible, and how to start debugging it.',
    datePublished: '2026-12-01',
    readingTime: '7 min read',
    html: `
<p>Any HTTP status code starting with 5 means the server acknowledges something went wrong on its end — as opposed to 4xx codes, which mean the client (you, or your request) did something the server didn't like. Here's what each common one actually means.</p>

<h2>500 Internal Server Error</h2>
<p>The catch-all. Something inside the application threw an unhandled exception — an unexpected null value, a database query that failed, a bug in the code path that request happened to hit. A 500 tells you almost nothing specific; it just means "the server tried to handle this and crashed while doing it."</p>
<p><strong>Where to look:</strong> Application logs, right around the timestamp of the error. Most frameworks log a stack trace for unhandled exceptions — that's almost always where the real answer is.</p>

<h2>502 Bad Gateway</h2>
<p>A 502 means a server acting as a gateway or proxy (a load balancer, reverse proxy, or CDN) received an invalid or malformed response from the upstream server it was trying to talk to. In plain terms: the front door is open, but whoever's supposed to answer behind it said something nonsensical, or didn't speak the expected protocol at all.</p>
<p><strong>Common causes:</strong> The application server crashed or isn't running at all (so the proxy gets nothing coherent back), a misconfigured proxy pointing at the wrong port or address, or the backend closing the connection mid-response.</p>
<p><strong>Where to look:</strong> Is the application process actually running? Check the proxy's own error logs (nginx, Cloudflare, your load balancer) — they usually log exactly which upstream failed and why.</p>

<h2>503 Service Unavailable</h2>
<p>A 503 means the server is up and able to respond, but is deliberately refusing to handle the request right now — usually because it's overloaded, in maintenance mode, or a dependency it needs (like a database) is temporarily unreachable. Unlike a 500 or 502, a 503 is often intentional: many frameworks and load balancers return it on purpose when they know they can't serve a good response.</p>
<p><strong>Common causes:</strong> Scheduled maintenance mode, a connection pool exhausted under load, auto-scaling not keeping up with a traffic spike, or a health check failing and a load balancer correctly taking an unhealthy instance out of rotation.</p>
<p><strong>Where to look:</strong> Resource metrics (CPU, memory, connection counts) around the time of the error, and whether maintenance mode was accidentally left on.</p>

<h2>504 Gateway Timeout</h2>
<p>A 504 means a proxy or gateway sent a request to an upstream server and simply never got a response back in time — it gave up waiting. This is different from a 502 (which means a response came back, just an invalid one); a 504 means no response came back at all within the allowed time.</p>
<p><strong>Common causes:</strong> A slow database query, an external API call that's hanging, or a backend that's simply overloaded and too busy to respond before the proxy's timeout elapses.</p>
<p><strong>Where to look:</strong> Slow query logs, and whether a downstream service your app depends on is itself slow or unresponsive.</p>

<h2>Quick reference</h2>
<table>
<tr><th>Code</th><th>Means</th><th>Likely cause</th></tr>
<tr><td>500</td><td>Unhandled error in the app itself</td><td>A bug, an unexpected input, a crash</td></tr>
<tr><td>502</td><td>Proxy got an invalid response from upstream</td><td>App server down or misconfigured proxy</td></tr>
<tr><td>503</td><td>Server deliberately refusing the request</td><td>Overload, maintenance mode, dependency down</td></tr>
<tr><td>504</td><td>Proxy got no response in time</td><td>A slow or hung backend request</td></tr>
</table>

<h2>Why it's worth knowing which one you're getting</h2>
<p>The specific code tells you where to start looking, which can save a lot of debugging time: a 502 points you at the connection between your proxy and your app, a 504 points you at something slow downstream, and a 503 points you at capacity or deliberate unavailability. An uptime monitor that reports the exact status code — not just "down" — turns an alert into a useful starting clue instead of just a worried notification.</p>

<h3>Frequently asked questions</h3>
<p><strong>Does WebWatch tell me which status code caused an outage?</strong> Yes — each check records the HTTP status code (or the specific connection error if no response came back at all), visible on the monitor's history.</p>
<p><strong>Is a 503 always bad?</strong> Not necessarily — a 503 returned intentionally during planned maintenance is working as designed. A 503 you didn't expect is a real problem worth investigating.</p>
<p><strong>What's the difference between a 502 and a 504, really?</strong> A 502 means some response came back, but it was invalid or malformed. A 504 means no response came back at all before the proxy gave up waiting. Both point to a problem with the upstream server, just a different flavor of it.</p>
`,
  },
  {
    slug: 'why-is-my-website-slow',
    title: 'Why Is My Website Slow? Response Time Basics',
    description: 'What "response time" actually measures, typical benchmarks, and the most common reasons a site that is technically "up" still feels slow.',
    datePublished: '2026-12-01',
    readingTime: '6 min read',
    html: `
<p>A website can be "up" — returning a 200 status code, technically reachable — and still be slow enough that it drives visitors away. Uptime and speed are related but separate problems. Here's how to think about response time.</p>

<h2>What response time actually measures</h2>
<p>In the simplest case — the kind an uptime monitor measures — response time is the time between sending an HTTP request and receiving the first byte of the response back, often called time to first byte (TTFB). It does not include the time a browser then spends downloading images, running JavaScript, or rendering the page — that's a separate, larger measurement usually called page load time.</p>
<p>TTFB mostly reflects server-side work: how long your application took to receive the request, do whatever processing it needed to do (database queries, template rendering, calls to other services), and start sending a response.</p>

<h2>Rough benchmarks</h2>
<ul>
<li><strong>Under 200ms</strong> — feels instant. Typical for a simple static page or a well-cached response.</li>
<li><strong>200–500ms</strong> — still feels fast for most users. Common for a straightforward server-rendered page with a database query or two.</li>
<li><strong>500ms–1s</strong> — noticeable but tolerable for most interactions; worth investigating if it's your homepage.</li>
<li><strong>Over 1 second</strong> — users start to perceive this as "slow." Over 3 seconds, a meaningful share of visitors will leave before the page even finishes loading.</li>
</ul>
<p>These are general guidelines, not hard rules — what counts as "slow enough to matter" depends on what the page is and what the user is trying to do with it.</p>

<h2>Common causes of slow response times</h2>
<ul>
<li><strong>Slow or unindexed database queries.</strong> By far the most common cause for dynamic sites. A query that's fast with 100 rows can become painfully slow with 100,000, especially without the right index.</li>
<li><strong>No caching.</strong> Recomputing the same expensive response on every single request, when the underlying data barely changes, wastes time that caching would eliminate entirely.</li>
<li><strong>Slow third-party calls.</strong> If your server calls another API (payments, email, analytics) synchronously before responding, that external service's latency becomes your latency.</li>
<li><strong>Undersized hosting.</strong> A server with too little CPU or memory for its traffic will queue requests, and response times climb as load increases — often with no clear chart telling you why until it's already a problem.</li>
<li><strong>Geography.</strong> A server in one region responding to a visitor on the other side of the world will always have a higher floor on response time just from network latency (the speed of light is a real constraint) — this is part of why CDNs exist.</li>
</ul>

<h2>Why tracking response time over time matters more than a single number</h2>
<p>A single response-time reading tells you almost nothing on its own — is 400ms good or bad for this particular page? What tells you something useful is the trend: if a page that normally responds in 150ms creeps up to 600ms over a few days with no code changes, that's an early warning of a growing problem (a slowly filling disk, a database table that's grown past where its indexes still help, a memory leak) — usually one you can catch and fix before it turns into a full outage.</p>

<h2>How WebWatch tracks this</h2>
<p>Every check WebWatch performs records the response time, not just whether the check passed. That builds a response-time chart for each monitor over time, so a slow creep shows up as a visible trend on the chart long before it becomes a 503 and an actual incident.</p>

<h3>Frequently asked questions</h3>
<p><strong>Is a slow response the same as downtime?</strong> No — a slow response that still eventually returns a successful status code is a performance issue, not an outage. WebWatch only opens an incident after a check actually fails (times out or returns an error status), not just because it was slow.</p>
<p><strong>What response time should I aim for?</strong> As a rough target, under 500ms for a dynamic page is reasonable for most small to medium sites; under 200ms is excellent. The right target depends on what the page does and who's using it.</p>
<p><strong>Can a CDN fix a slow response time?</strong> A CDN helps a lot with static assets (images, CSS, JS) and can cache full HTML responses for pages that don't change per-user, but it won't speed up a genuinely slow database query or API call happening on every dynamic request — that has to be fixed at the source.</p>
`,
  },
  {
    slug: 'cloudflare-error-522-connection-timed-out',
    title: 'Cloudflare Error 522: Connection Timed Out — What It Means and How to Fix It',
    description: 'Cloudflare 522 means your origin server didn\'t respond to Cloudflare\'s connection attempt in time. Here\'s what causes it and how to fix it.',
    datePublished: '2026-12-05',
    readingTime: '4 min read',
    html: `
<p>A Cloudflare 522 error means Cloudflare tried to open a connection to your origin server and never got a response in time, so it gave up and showed this page to your visitor instead. It's not a Cloudflare outage — it's Cloudflare telling you it couldn't reach your server, or your server took too long to answer.</p>

<p>This is different from a timeout that happens after Cloudflare connects but your server is slow to send data back (that's a 524). A 522 happens earlier: the TCP connection itself either failed outright or wasn't established within Cloudflare's connection timeout window.</p>

<h2>What causes a 522</h2>

<p>A few things typically cause this, roughly in order of how often they show up:</p>

<ul>
<li><strong>The origin server is down or unresponsive.</strong> The web server process crashed, the host rebooted, or the machine is out of resources (CPU, memory, or open connections maxed out) and can't accept new connections.</li>
<li><strong>A firewall is blocking Cloudflare's IP ranges.</strong> If your server firewall, security group, or hosting provider's network rules don't allow traffic from Cloudflare's published IP ranges, the connection attempt just hangs until it times out.</li>
<li><strong>Network routing problems between Cloudflare and your origin.</strong> Sometimes the issue isn't your server or Cloudflare individually, but the path between them — a routing issue at your hosting provider or an upstream network.</li>
<li><strong>The web server is overloaded and not accepting new connections fast enough.</strong> This looks similar to "server is down" from Cloudflare's side, but the server is technically up — it's just too busy to respond before the timeout.</li>
<li><strong>Incorrect DNS or origin configuration.</strong> If the DNS record behind the Cloudflare-proxied hostname points to the wrong IP, or an old IP that no longer serves traffic, connections will fail or hang.</li>
</ul>

<h2>How to fix it</h2>

<h3>1. Check whether your origin server is actually reachable</h3>
<p>Before touching Cloudflare settings, confirm the server itself is up. First, use WebWatch's <a href="/tools/website-down-checker/">website down checker</a> to confirm the error is happening for everyone, not just on your own connection or ISP. Then test your origin directly, bypassing Cloudflare, by sending the request straight to your server's IP address: <code>curl -I --resolve example.com:443:203.0.113.10 https://example.com/</code> (replace the domain and IP with your own). If that direct request hangs or fails, the problem is on your server or its network. If it works, look at the path between Cloudflare and your origin.</p>

<h3>2. Check your server's resource usage and logs</h3>
<p>If the server is reachable but slow to respond, check CPU, memory, and active connection counts. A web server pinned at 100% CPU or out of worker processes/threads will accept the TCP connection late or not at all. Restarting an overloaded web server process (nginx, Apache, PHP-FPM, etc.) is sometimes enough to clear a 522 that started after a traffic spike.</p>

<h3>3. Confirm your firewall allows Cloudflare's IP ranges</h3>
<p>If you run a firewall on the origin server or through your hosting provider's network/security group settings, make sure inbound traffic from Cloudflare's IP ranges is allowed on the ports Cloudflare connects on (typically 80 and 443). Cloudflare publishes its current IP ranges, and these can change over time, so if your firewall rules are old or were set up manually, re-check them against the current list rather than assuming they're still correct.</p>

<h3>4. Verify your DNS record points to the right origin</h3>
<p>In your Cloudflare DNS settings, confirm the proxied (orange-cloud) A or CNAME record for the affected hostname points to your current server IP. If you've migrated hosts, resized a server, or changed providers recently, a stale DNS entry pointing at an old IP will produce exactly this error.</p>

<h3>5. Check with your hosting provider</h3>
<p>If the server looks healthy, the firewall looks fine, and DNS is correct, the problem may be network-level between your host and Cloudflare. Your hosting provider's status page or support team can tell you if there's a known routing or network issue on their end.</p>

<h2>522 vs. other 5xx errors</h2>
<p>Cloudflare has several similar-looking error codes that mean different things — 521, 523, and 524 are related but distinct from 522, and mixing them up can send you down the wrong troubleshooting path. Our <a href="/guides/cloudflare-error-524-a-timeout-occurred/">guide to Cloudflare error 524</a> has a side-by-side comparison of 521, 522, 523, and 524, and the <a href="/guides/5xx-server-errors-explained/">guide to 5xx server errors</a> covers the standard 500, 502, 503, and 504 codes.</p>

<h2>Keeping ahead of it</h2>
<p>A 522 that only lasts a few seconds is easy to miss if you're not watching for it, but one that lasts minutes or hours means real visitors are hitting an error page. Monitoring your site from the outside — the way a visitor or Cloudflare would see it — means you find out within minutes instead of waiting for a customer to tell you.</p>
`,
  },
  {
    slug: 'cloudflare-error-524-a-timeout-occurred',
    title: 'Cloudflare Error 524: A Timeout Occurred — Causes and Fixes',
    description: 'Cloudflare 524 means your server accepted the connection but took longer than 100 seconds to respond. Here\'s what causes it and how to fix it.',
    datePublished: '2026-12-16',
    readingTime: '5 min read',
    html: `
<p>A Cloudflare 524 error ("A timeout occurred") means Cloudflare successfully connected to your origin server, sent the request, and then waited — but your server didn't send back an HTTP response within Cloudflare's timeout, which is 100 seconds by default. Cloudflare stops waiting and shows the visitor a 524 page instead.</p>

<p>The important part is that the connection worked. Your server is up and reachable; it's just too slow to answer this particular request. That makes a 524 a performance problem rather than an outage in the usual sense, and the fix is usually on your server, not in Cloudflare's settings.</p>

<h2>What causes a 524</h2>

<ul>
<li><strong>A long-running request.</strong> The most common cause: a page or API endpoint that does heavy work before responding — generating a large report or export, processing an upload, running a big import, or calling a slow third-party API and waiting for it.</li>
<li><strong>Slow database queries.</strong> A query that's missing an index, scanning a huge table, or waiting on a lock can hold the response for well over a minute, especially as your data grows.</li>
<li><strong>An overloaded server.</strong> If every worker process or thread is busy, new requests queue up. The connection is accepted, but the request isn't processed until a worker frees up, and by then the 100 seconds may be gone.</li>
<li><strong>A stuck or deadlocked process.</strong> Application code that hangs — waiting forever on a network call with no timeout of its own, for example — will run until Cloudflare gives up.</li>
</ul>

<h2>How to fix it</h2>

<h3>1. Find which requests are timing out</h3>
<p>A 524 almost always affects specific URLs, not the whole site. Check your web server or application logs for requests that took close to (or more than) 100 seconds, or that never logged a response at all. If only one endpoint is affected — say, an export or an admin report — you know exactly where to look. If every page is slow, the problem is server-wide load rather than one piece of code.</p>

<h3>2. Move long-running work out of the request</h3>
<p>If a request legitimately needs minutes of work, don't make the visitor's browser wait for it. Return a response right away (for example, "your export is being prepared"), do the work in a background job or queue, and let the user check back, refresh, or get an email when it's done. This is the most reliable fix, because it removes the long wait entirely instead of trying to stretch the timeout.</p>

<h3>3. Speed up slow queries and code paths</h3>
<p>Profile the slow request. Add missing database indexes, paginate large result sets instead of loading everything at once, cache expensive results, and set your own timeouts on outbound calls to third-party APIs so one slow dependency can't hold your response hostage.</p>

<h3>4. Check server capacity</h3>
<p>If 524s appear during traffic spikes and every page is slow, look at CPU, memory, and how many worker processes or threads your web server or app server allows. Requests waiting in a queue behind busy workers can time out even if each request on its own is fast.</p>

<h3>5. Route genuinely long requests around the proxy</h3>
<p>If you have an endpoint that truly must hold a connection open for more than 100 seconds and can't be made asynchronous, one option is to serve it from a separate hostname set to "DNS only" (grey cloud) in Cloudflare, so requests go straight to your server without Cloudflare's proxy timeout. The trade-off is that traffic to that hostname loses Cloudflare's caching and protection. On Enterprise plans, Cloudflare also allows the proxy read timeout to be raised — but for most sites, making the work faster or asynchronous is the better fix.</p>

<h2>524 vs. 521, 522, and 523</h2>
<p>These Cloudflare errors look alike but point at different stages of the connection, so it's worth knowing which one you're seeing:</p>
<ul>
<li><strong>521 — Web server is down.</strong> Your origin actively refused the connection. Usually the web server isn't running, or a firewall is rejecting Cloudflare.</li>
<li><strong>522 — Connection timed out.</strong> Cloudflare couldn't establish a connection to your origin in time at all. See our <a href="/guides/cloudflare-error-522-connection-timed-out/">guide to Cloudflare error 522</a>.</li>
<li><strong>523 — Origin is unreachable.</strong> Cloudflare couldn't find a route to your origin, often because of a DNS record pointing to the wrong or an outdated IP address.</li>
<li><strong>524 — A timeout occurred.</strong> The connection worked, but your server didn't respond within 100 seconds.</li>
</ul>
<p>In short: 521, 522, and 523 mean Cloudflare couldn't talk to your server properly; 524 means it could, and your server was too slow. For the standard 500, 502, 503, and 504 codes, see our <a href="/guides/5xx-server-errors-explained/">guide to 5xx server errors</a>.</p>

<h2>Catching slowness before it becomes a 524</h2>
<p>By the time visitors see a 524, a request has already been stuck for over a minute and a half. Watching your response times is a better early warning. WebWatch checks your URL every 5, 10, or 15 minutes and treats a check as failed if the site doesn't respond within 5 seconds, retrying before it marks the site down — so a page that's drifting toward a 524 shows up as a timeout alert long before Cloudflare's 100-second limit, and the alert email tells you the request timed out rather than just that the site is down. To learn more about what counts as slow, see <a href="/guides/why-is-my-website-slow/">why is my website slow?</a>, and to check a site right now, use the <a href="/tools/website-down-checker/">website down checker</a>.</p>
`,
  },
]
