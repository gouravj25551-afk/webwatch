import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FEATURES, FAQS, GUIDE_TEASERS, PLANS, planFeatures } from '../src/content/landing.js'
import { GUIDES } from '../src/content/guides.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DIST = join(ROOT, 'dist')
const SITE = 'https://webwatch.site'

const MARK_SVG = `<svg viewBox="0 0 40 24" fill="none" aria-hidden="true"><path d="M1.5 12H12.5M27.5 12H38.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="20" cy="12" rx="7.5" ry="5.6" stroke="currentColor" stroke-width="2.6"/><circle cx="20" cy="12" r="2.9" fill="currentColor"/></svg>`

function readAssetTags() {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8')
  const scriptMatch = html.match(/<script[^>]*src="([^"]+)"[^>]*><\/script>/)
  const styleMatch = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
  if (!scriptMatch || !styleMatch) throw new Error('Could not find built asset tags in dist/index.html')
  return { scriptTag: scriptMatch[0], styleTag: styleMatch[0] }
}

function themeScript() {
  return `<script>try{document.body.className=localStorage.getItem('webwatch-theme')==='dark'?'theme-dark':'theme-light'}catch(e){document.body.className='theme-light'}</script>`
}

// Escape text placed inside an HTML attribute or <title>, so quotes in copy can't break the tag.
function attr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Keep a page title within roughly what Google shows (~60 chars): add the brand only if it fits.
function pageTitle(title, suffix = ' · WebWatch') {
  return (title + suffix).length <= 60 ? title + suffix : title
}

function jsonLdTag(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
}

const LOGO = `${SITE}/android-chrome-512x512.png`
const PUBLISHER = { '@type': 'Organization', name: 'WebWatch', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: LOGO } }

function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${SITE}${item.path}` })),
  }
}

function headTags({ title: rawTitle, description: rawDescription, canonical, ogImage, jsonLd, styleTag, noindex = false }) {
  const ld = (jsonLd || []).map(jsonLdTag).join('\n')
  const title = attr(rawTitle)
  const description = attr(rawDescription)
  const indexTags = noindex
    ? '<meta name="robots" content="noindex" />'
    : `<link rel="canonical" href="${canonical}" />`
  const ogUrl = canonical ? `\n<meta property="og:url" content="${canonical}" />` : ''
  return `<meta charset="UTF-8" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="description" content="${description}" />
${indexTags}
<title>${title}</title>
<meta property="og:type" content="${jsonLd && jsonLd.some((o) => o['@type'] === 'Article') ? 'article' : 'website'}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />${ogUrl}
<meta property="og:image" content="${SITE}${ogImage || '/og-image.png'}" />
<meta property="og:site_name" content="WebWatch" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<meta name="twitter:image" content="${SITE}${ogImage || '/og-image.png'}" />
${styleTag}
${ld}`
}

function nav() {
  return `<header class="landing-nav">
  <a class="brand" href="/" style="text-decoration:none"><span class="brand-mark">${MARK_SVG}</span><span>webwatch</span></a>
  <nav class="nav-links">
    <a href="/guides/">Guides</a>
    <a href="/tools/website-down-checker/">Down checker</a>
    <a href="/tools/uptime-calculator/">Uptime calculator</a>
    <a class="primary pill" href="/">Open WebWatch</a>
  </nav>
</header>`
}

function footer() {
  const year = new Date().getFullYear()
  return `<footer class="landing-footer">
  <div class="brand small"><span class="brand-mark">${MARK_SVG}</span><span>webwatch</span></div>
  <nav>
    <a href="/guides/">Guides</a>
    <a href="/tools/website-down-checker/">Down checker</a>
    <a href="/tools/uptime-calculator/">Uptime calculator</a>
    <a href="/privacy">Privacy</a>
    <a href="/terms">Service terms</a>
    <a href="https://github.com/gouravj25551-afk/webwatch" target="_blank" rel="noreferrer">GitHub</a>
    <a href="https://x.com/gourav_jain_7" target="_blank" rel="noreferrer">X</a>
  </nav>
  <small>© ${year} WebWatch.</small>
</footer>`
}

function page({ head, bodyHtml, extraScript = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body class="theme-light">
${themeScript()}
<div class="app-shell">
${bodyHtml}
</div>
${extraScript}
</body>
</html>
`
}

function writeFile(relPath, content) {
  const full = join(DIST, relPath)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}

// ---------- Homepage: inject a static, crawlable snapshot into #root ----------
function buildHomeSnapshot() {
  const features = FEATURES.map((f) => `<div class="feature-card"><h3>${f.title}${f.badge ? `<span class="badge-soon">${f.badge}</span>` : ''}</h3><p>${f.desc}</p></div>`).join('')
  const guideCards = GUIDE_TEASERS.map((g) => `<a class="guide-card" href="/guides/${g.slug}/"><h3>${g.title}</h3><p>${g.desc}</p></a>`).join('')
  const faqs = FAQS.map((f) => `<details class="faq-item"><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')
  return `
${nav()}
<main>
<section class="hero">
  <span class="api-pill hero-pill"><i></i>All systems normal</span>
  <p class="hero-wordmark"><span class="brand-mark">${MARK_SVG}</span>meet webwatch.</p>
  <h1 class="hero-pitch">Know the second your site goes down.</h1>
  <p class="hero-sub">Checks every 5 minutes, alerts you by email the moment something breaks, and tells you the second it's back.</p>
  <a class="primary pill large" href="#" style="text-decoration:none;display:inline-flex">Start monitoring</a>
  <p class="tiny">From $5/year for 2 sites · Email alerts · Cancel anytime</p>
</section>
<section class="features-section">
  <div class="section-head centered"><span class="eyebrow">Features</span><h2>Everything you need, nothing you don't.</h2></div>
  <div class="feature-grid">${features}</div>
</section>
<section class="pricing-section">
  <div class="section-head centered"><span class="eyebrow">Pricing</span><h2>Simple yearly pricing.</h2></div>
  <div class="plan-cards">
    ${PLANS.map((plan) => `<article class="plan-card${plan.featured ? ' featured' : ''}"><div class="plan-card-head"><h3>${plan.name}</h3>${plan.featured ? '<span class="plan-card-badge">Best value</span>' : ''}</div><div class="plan-card-price"><strong>$${plan.priceUsd}</strong><span>/year</span></div><p class="plan-card-tagline">${plan.tagline}</p><ul>${planFeatures(plan).map((f) => `<li${f.highlight ? ' class="plan-extra"' : ''}><svg class="plan-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${f.text}</li>`).join('')}</ul></article>`).join('')}
  </div>
  <p class="plan-cards-note">Billed yearly through Dodo Payments. Renews automatically, cancel anytime.</p>
</section>
<section class="guides-faq-section">
  <div class="guides-col"><span class="eyebrow">Guides</span><h2>How it works.</h2><div class="guides-list">${guideCards}</div><a class="view-all-link" href="/guides/">View all guides →</a></div>
  <div class="faq-col"><span class="eyebrow">FAQ</span><h2>Questions, answered.</h2><div class="faq-list">${faqs}</div></div>
</section>
</main>
${footer()}
`
}

function buildSoftwareAppJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'WebWatch',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (web-based)',
    url: SITE,
    description: 'WebWatch monitors websites and APIs for uptime, response time, and incidents, alerting you by email the moment something goes down.',
    offers: PLANS.map((plan) => ({ '@type': 'Offer', name: plan.name, price: String(plan.priceUsd), priceCurrency: 'USD', description: `${plan.name}: ${plan.sites} websites, ${[...(plan.extras || []).map((e) => e.toLowerCase()), '5-minute checks', 'email alerts'].join(', ')}, billed yearly` })),
  }
}

function buildFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

function patchIndexHtml() {
  const { scriptTag, styleTag } = readAssetTags()
  let html = readFileSync(join(DIST, 'index.html'), 'utf8')
  const head = headTags({
    title: 'WebWatch — Simple Website Uptime Monitor from $5/year',
    description: 'Know the second your site goes down. WebWatch checks your website or API every 5 minutes and emails you the moment something breaks. From $5/year.',
    canonical: `${SITE}/`,
    jsonLd: [buildSoftwareAppJsonLd(), buildFaqJsonLd()],
    styleTag,
  })
  html = html.replace(/<head>[\s\S]*<\/head>/, `<head>\n${head}\n</head>`)
  html = html.replace(/<body[^>]*>/, `<body class="theme-light">\n${themeScript()}`)
  html = html.replace('<div id="root"></div>', `<div id="root">${buildHomeSnapshot()}</div>`)
  if (!html.includes(scriptTag)) html = html.replace('</body>', `${scriptTag}\n</body>`)
  writeFileSync(join(DIST, 'index.html'), html)
}

// ---------- Guides ----------
function guidePage(guide) {
  const { styleTag } = readAssetTags()
  const canonical = `${SITE}/guides/${guide.slug}/`
  const jsonLd = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified || guide.datePublished,
    image: `${SITE}/og-image.png`,
    url: canonical,
    author: { '@type': 'Person', name: 'Gourav Jain', url: 'https://x.com/gourav_jain_7' },
    publisher: PUBLISHER,
    mainEntityOfPage: canonical,
  }, breadcrumbs([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides/' },
    { name: guide.title, path: `/guides/${guide.slug}/` },
  ])]
  const head = headTags({ title: pageTitle(guide.title), description: guide.description, canonical, jsonLd, styleTag })
  const body = `
${nav()}
<main class="content-page">
  <a class="content-back" href="/guides/">← All guides</a>
  <article>
    <span class="eyebrow content-eyebrow">Guide</span>
    <h1>${guide.title}</h1>
    <p class="content-meta">${guide.readingTime} · Published ${guide.datePublished}</p>
    <div class="prose">${guide.html}</div>
  </article>
  <div class="guide-cta">
    <p>Ready to stop checking manually?</p>
    <a class="primary pill" href="/" style="text-decoration:none;display:inline-flex">Start monitoring</a>
  </div>
</main>
${footer()}
`
  return page({ head, bodyHtml: body })
}

function guidesIndexPage() {
  const { styleTag } = readAssetTags()
  const canonical = `${SITE}/guides/`
  const head = headTags({
    title: 'Uptime Monitoring Guides · WebWatch',
    description: 'Plain-English guides to uptime monitoring, HTTP status codes, response time, and keeping your website or API reliable.',
    canonical,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'WebWatch Guides',
      url: canonical,
      publisher: PUBLISHER,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/guides/${g.slug}/`, name: g.title })),
      },
    }, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }])],
    styleTag,
  })
  const cards = GUIDES.map((g) => `<a class="guide-index-card" href="/guides/${g.slug}/"><h2>${g.title}</h2><p>${g.description}</p></a>`).join('')
  const body = `
${nav()}
<main class="content-page">
  <span class="eyebrow content-eyebrow">Guides</span>
  <h1>Uptime monitoring, explained.</h1>
  <p class="content-meta">${GUIDES.length} guides on keeping your website or API reliable.</p>
  <div class="guide-index-list">${cards}</div>
</main>
${footer()}
`
  return page({ head, bodyHtml: body })
}

// ---------- Tools ----------
function downCheckerPage() {
  const { styleTag } = readAssetTags()
  const canonical = `${SITE}/tools/website-down-checker/`
  const head = headTags({
    title: 'Is My Website Down? Free Website Down Checker · WebWatch',
    description: 'Check instantly if a website is down for everyone or just you. Free, no account needed — powered by WebWatch.',
    canonical,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Website Down Checker',
      url: canonical,
      description: 'Check whether a website or API is down for everyone or just you.',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web-based)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: PUBLISHER,
    }, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Website Down Checker', path: '/tools/website-down-checker/' }])],
    styleTag,
  })
  const body = `
${nav()}
<main class="content-page">
  <span class="eyebrow content-eyebrow">Free tool</span>
  <h1>Is my website down?</h1>
  <p class="content-meta">Paste a URL below for an instant, real check — no account needed.</p>
  <div class="tool-card">
    <form id="down-checker-form">
      <label style="display:grid;gap:7px;font-size:12px;font-weight:700;">Website or API URL
        <input id="down-checker-url" type="text" inputmode="url" placeholder="example.com" required style="width:100%;height:46px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);" />
      </label>
      <button class="primary pill" type="submit" style="margin-top:14px">Check now</button>
    </form>
    <div id="down-checker-result" class="tool-result"></div>
  </div>
  <div class="prose">
    <h2>How this works</h2>
    <p>This tool sends a real HTTP request to the URL you enter directly from WebWatch's infrastructure — not from your browser or device — so it tells you whether a site is down for everyone, not just for you. It's the same check WebWatch runs automatically every 5, 10, or 15 minutes for monitored sites.</p>
    <p>Want to know automatically, the moment it happens, instead of checking manually? <a href="/">Set up monitoring</a> — 5-minute checks and email alerts, from $5 a year for 2 websites.</p>
    <p>Not sure if what you're seeing is downtime or just a slow response? Read <a href="/guides/how-to-check-if-a-website-is-down/">how to check if a website is down</a>.</p>
  </div>
</main>
${footer()}
`
  const script = `<script>
document.getElementById('down-checker-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  var url = document.getElementById('down-checker-url').value;
  var result = document.getElementById('down-checker-result');
  result.className = 'tool-result visible';
  result.textContent = 'Checking…';
  try {
    var res = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: url }) });
    var data = await res.json();
    if (!res.ok) { result.textContent = data.message || 'Could not check that URL.'; return; }
    var statusLine = data.limited ? ('🟡 Up — ' + data.note + ' ' + data.responseTimeMs + ' ms') : data.isUp ? ('✅ Up — HTTP ' + data.statusCode + ', ' + data.responseTimeMs + ' ms') : ('🔴 Down — ' + (data.error || ('HTTP ' + data.statusCode)));
    result.textContent = statusLine;
  } catch (err) {
    result.textContent = 'Could not reach the check service. Try again shortly.';
  }
});
</script>`
  return page({ head, bodyHtml: body, extraScript: script })
}

function uptimeCalculatorPage() {
  const { styleTag } = readAssetTags()
  const canonical = `${SITE}/tools/uptime-calculator/`
  const head = headTags({
    title: 'Uptime Calculator: % to Allowed Downtime · WebWatch',
    description: 'Convert an uptime percentage (99%, 99.9%, 99.99%...) into allowed downtime per day, week, month, and year — or the other way around.',
    canonical,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Uptime Calculator',
      url: canonical,
      description: 'Convert an uptime percentage into allowed downtime per day, week, month and year.',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web-based)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: PUBLISHER,
    }, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Uptime Calculator', path: '/tools/uptime-calculator/' }])],
    styleTag,
  })
  const body = `
${nav()}
<main class="content-page">
  <span class="eyebrow content-eyebrow">Free tool</span>
  <h1>Uptime calculator</h1>
  <p class="content-meta">Enter an uptime percentage to see allowed downtime, or pick a preset.</p>
  <div class="tool-card">
    <label style="display:grid;gap:7px;font-size:12px;font-weight:700;">Uptime percentage
      <input id="uptime-input" type="number" step="0.001" min="0" max="100" value="99.9" style="width:100%;height:46px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);" />
    </label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" class="secondary pill" data-preset="99">99%</button>
      <button type="button" class="secondary pill" data-preset="99.5">99.5%</button>
      <button type="button" class="secondary pill" data-preset="99.9">99.9%</button>
      <button type="button" class="secondary pill" data-preset="99.95">99.95%</button>
      <button type="button" class="secondary pill" data-preset="99.99">99.99%</button>
    </div>
    <div class="calc-grid">
      <div><span>Per day</span><strong id="calc-day">—</strong></div>
      <div><span>Per week</span><strong id="calc-week">—</strong></div>
      <div><span>Per month</span><strong id="calc-month">—</strong></div>
      <div><span>Per year</span><strong id="calc-year">—</strong></div>
    </div>
  </div>
  <div class="prose">
    <h2>How this is calculated</h2>
    <p>Allowed downtime = total time in the period × (1 − uptime ÷ 100). A month is approximated as 30.44 days (365.25 ÷ 12) for this calculator.</p>
    <p>Want the full explanation of what these numbers mean in practice? Read <a href="/guides/what-does-99-9-percent-uptime-mean/">what does 99.9% uptime actually mean</a>.</p>
    <p><a href="/">Monitor your own uptime</a> — WebWatch tracks a real, rolling 30-day uptime percentage for every site you add.</p>
  </div>
</main>
${footer()}
`
  const script = `<script>
function fmt(ms) {
  var s = ms / 1000;
  if (s < 60) return s.toFixed(s < 10 ? 1 : 0) + ' sec';
  var m = s / 60;
  if (m < 60) return m.toFixed(m < 10 ? 1 : 0) + ' min';
  var h = m / 60;
  if (h < 48) return h.toFixed(1) + ' hr';
  return (h / 24).toFixed(2) + ' days';
}
function recalc() {
  var pct = parseFloat(document.getElementById('uptime-input').value);
  if (isNaN(pct) || pct < 0 || pct > 100) return;
  var downFraction = 1 - pct / 100;
  var day = 24 * 60 * 60 * 1000;
  document.getElementById('calc-day').textContent = fmt(day * downFraction);
  document.getElementById('calc-week').textContent = fmt(day * 7 * downFraction);
  document.getElementById('calc-month').textContent = fmt(day * 30.44 * downFraction);
  document.getElementById('calc-year').textContent = fmt(day * 365.25 * downFraction);
}
document.getElementById('uptime-input').addEventListener('input', recalc);
document.querySelectorAll('[data-preset]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    document.getElementById('uptime-input').value = btn.getAttribute('data-preset');
    recalc();
  });
});
recalc();
</script>`
  return page({ head, bodyHtml: body, extraScript: script })
}

// ---------- 404 ----------
function notFoundPage() {
  const { styleTag } = readAssetTags()
  const head = headTags({
    title: 'Page not found · WebWatch',
    description: 'This page does not exist on WebWatch.',
    noindex: true,
    styleTag,
  })
  const body = `
${nav()}
<main class="notfound-page">
  <div>
    <span class="brand-mark" style="width:56px;height:56px;display:inline-grid;place-items:center;border-radius:16px;margin-bottom:20px">${MARK_SVG}</span>
    <h1 style="font:800 32px/1.2 var(--font);margin:0 0 10px;">Page not found</h1>
    <p style="color:var(--muted);margin:0 0 24px;">The page you're looking for doesn't exist, or the link may be broken.</p>
    <a class="primary pill" href="/" style="text-decoration:none;display:inline-flex">Go home</a>
  </div>
</main>
`
  return page({ head, bodyHtml: body })
}

// ---------- Sitemap ----------
function sitemap() {
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/guides/', priority: '0.8' },
    ...GUIDES.map((g) => ({ loc: `/guides/${g.slug}/`, priority: '0.7', lastmod: g.dateModified || g.datePublished })),
    { loc: '/tools/website-down-checker/', priority: '0.8' },
    { loc: '/tools/uptime-calculator/', priority: '0.8' },
    { loc: '/privacy', priority: '0.3' },
    { loc: '/terms', priority: '0.3' },
  ]
  const latestGuide = GUIDES.map((g) => g.dateModified || g.datePublished).sort().at(-1)
  for (const u of urls) if (!u.lastmod && (u.loc === '/guides/')) u.lastmod = latestGuide
  const body = urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

// ---------- Run ----------
patchIndexHtml()
writeFile('guides/index.html', guidesIndexPage())
for (const guide of GUIDES) writeFile(`guides/${guide.slug}/index.html`, guidePage(guide))
writeFile('tools/website-down-checker/index.html', downCheckerPage())
writeFile('tools/uptime-calculator/index.html', uptimeCalculatorPage())
writeFile('404.html', notFoundPage())
writeFile('sitemap.xml', sitemap())

console.log(`Prerendered: index.html (patched), guides/index.html, ${GUIDES.length} guide pages, 2 tool pages, 404.html, sitemap.xml`)
