export const DEMO_STEPS = [
  { status: 'up', title: 'All checks passing', caption: 'WebWatch pings yourwebsite.com every five minutes. Right now everything looks healthy.' },
  { status: 'down', title: 'A check fails three times', caption: 'After three failed attempts in a row, WebWatch calls it downtime and emails you immediately.' },
  { status: 'recovered', title: 'Back online', caption: 'The moment the site responds again, WebWatch confirms recovery and closes the incident.' },
]

export const FEATURES = [
  { title: '5, 10, or 15-minute checks', desc: 'Pick how often WebWatch checks each website.' },
  { title: '3 retries before alerting', desc: 'No false alarms from one flaky request.' },
  { title: 'Email alerts', desc: 'Instant notice the moment something breaks, and when it recovers.' },
  { title: 'Slack alerts', desc: 'Send alerts straight to a channel.', badge: 'Coming soon' },
  { title: 'Incident history', desc: 'See every downtime, start to resolution.' },
  { title: 'Uptime %', desc: '30-day uptime at a glance for every website.' },
  { title: 'Response-time chart', desc: 'Spot slow creep before it becomes an outage.' },
]

// Keep in sync with PLANS in cloudflare-app/src/index.js (the API is the source of truth at checkout).
export const PLANS = [
  { id: 'starter', name: 'Starter', sites: 2, priceUsd: 5, tagline: 'For a personal site and a side project.', extras: [] },
  // Team alerts: the site's alert address plus up to 4 confirmed teammates (teammates in the API's PLANS).
  { id: 'pro', name: 'Pro', sites: 5, priceUsd: 10, tagline: '5 websites, and your whole team hears about downtime.', featured: true, extras: ['Team alerts for up to 5 people'] },
]

export const PLAN_FEATURES = [
  'Checks every 5, 10, or 15 minutes',
  'Email alerts on downtime and recovery',
  'Uptime and incident history',
  'Renews yearly, cancel anytime',
]

// A plan card's checklist: site count, then plan-only extras (highlighted), then what every plan gets.
export function planFeatures(plan) {
  return [
    { text: `Monitor ${plan.sites} websites` },
    ...(plan.extras || []).map((text) => ({ text, highlight: true })),
    ...PLAN_FEATURES.slice(0, 3).map((text) => ({ text })),
  ]
}

export const FAQS = [
  { q: 'How much does it cost?', a: 'Starter is $5 a year for 2 websites. Pro is $10 a year for 5 websites and adds team alerts, so up to 5 people get every alert. Both include 5-minute checks and email alerts, renew yearly, and can be cancelled anytime. The website down checker and uptime calculator stay free.' },
  { q: 'How fast are alerts?', a: 'WebWatch retries a failing check up to three times, then emails you within the current check cycle.' },
  { q: 'Can I monitor an API, not just a website?', a: 'Yes. Any public HTTP or HTTPS endpoint that returns a 2xx–3xx response works.' },
  { q: 'What happens after three failed checks?', a: 'WebWatch opens an incident, emails you, and keeps checking until the website responds again.' },
  { q: 'Is my data private?', a: 'Only you can see your monitors. WebWatch never shares monitored URLs or results.' },
]

// Teaser cards shown on the homepage, each linking to the full guide.
export const GUIDE_TEASERS = [
  { slug: 'what-is-uptime-monitoring', title: 'What is uptime monitoring?', desc: 'The basics of checking whether a website or API is reachable, and why it matters.' },
  { slug: 'how-to-check-if-a-website-is-down', title: 'How to check if a website is down', desc: 'Quick ways to tell if a site is actually down, or if it is just you.' },
  { slug: 'website-down-alerts-by-email', title: 'Website down alerts by email', desc: 'How WebWatch decides something is really down, and when it emails you.' },
  { slug: '5xx-server-errors-explained', title: '5xx server errors explained', desc: 'What 500, 502, 503, and 504 actually mean, and who is responsible for fixing each one.' },
]
