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

export const FAQS = [
  { q: 'Is it really free?', a: 'Yes — monitoring one website with 5-minute checks and email alerts is free, no card required.' },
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
