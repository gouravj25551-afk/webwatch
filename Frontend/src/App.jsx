import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { DEMO_STEPS, FEATURES, FAQS, GUIDE_TEASERS, PLANS, planFeatures } from './content/landing'

function cookieValue(name) {
  return document.cookie.split('; ').find((value) => value.startsWith(`${name}=`))?.slice(name.length + 1) || ''
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(!['GET', 'HEAD'].includes(options.method || 'GET') ? { 'X-CSRF-Token': cookieValue('webwatch_csrf') } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed')
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

function WebWatchMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 24" fill="none" aria-hidden="true">
      <path d="M1.5 12H12.5M27.5 12H38.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="20" cy="12" rx="7.5" ry="5.6" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="20" cy="12" r="2.9" fill="currentColor" />
    </svg>
  )
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function useReveal() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(prefersReducedMotion)

  useEffect(() => {
    if (visible) return
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  return [ref, visible]
}

function RevealCard({ children, className = '', as: Tag = 'div', ...rest }) {
  const [ref, visible] = useReveal()
  return <Tag ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} {...rest}>{children}</Tag>
}

function ThemeRope({ theme, onToggle }) {
  const startY = useRef(null)
  const pullDistance = useRef(0)
  const [pull, setPull] = useState(0)

  function start(event) {
    startY.current = event.clientY
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  function move(event) {
    if (startY.current == null) return
    pullDistance.current = Math.max(0, Math.min(60, event.clientY - startY.current))
    setPull(pullDistance.current)
  }
  function end() {
    if (pullDistance.current > 28) onToggle()
    startY.current = null
    pullDistance.current = 0
    setPull(0)
  }

  const ropeHeight = 46 + pull
  const sway = 4 + Math.sin(pull / 9) * 4
  return <div className="theme-rope" role="switch" aria-label={`Pull to switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-checked={theme === 'dark'} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
    <svg className="rope-line" viewBox="0 0 48 100" preserveAspectRatio="none" style={{ height: `${ropeHeight}px` }} aria-hidden="true"><path d={`M24 0 C${24 + sway} 18 ${24 - sway} 34 24 50 C${24 + sway} 67 ${24 - sway} 84 24 100`} /></svg>
    <span className="rope-handle" style={{ transform: `translate(${Math.sin(pull / 11) * 6}px, ${pull}px)` }}>{theme === 'dark' ? '☾' : '☀'}</span>
  </div>
}

function formatDate(value) {
  if (!value) return 'Never'
  return new Intl.DateTimeFormat('en', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(value))
}

function statusLabel(status) {
  return { UP: 'Operational', DOWN: 'Down', PAUSED: 'Paused', UNKNOWN: 'Checking' }[status] || status
}

/* ---------- Landing page ---------- */

function MockBrowser({ status }) {
  const label = status === 'down' ? 'Not responding' : status === 'recovered' ? 'Responding again' : 'Operational'
  return (
    <div className={`mock-browser status-${status}`}>
      <div className="mock-chrome"><i /><i /><i /><span>yourwebsite.com</span></div>
      <div className="mock-body">
        <div className="mock-row">
          <span className={`status-dot ${status === 'down' ? 'down' : 'up'}`} />
          <div><b>yourwebsite.com</b><small>{label}</small></div>
          <strong>{status === 'down' ? '—' : '99.9%'}</strong>
        </div>
        <div className="mock-chart">{Array.from({ length: 14 }).map((_, index) => <i key={index} style={{ height: `${26 + ((index * 17) % 52)}%` }} />)}</div>
        {status === 'down' && (
          <div className="mock-alert">
            <span className="mock-alert-icon">!</span>
            <div><b>WebWatch alert</b><small>yourwebsite.com is down</small></div>
          </div>
        )}
        {status === 'recovered' && <div className="mock-resolved">Resolved after 2m 14s</div>}
      </div>
    </div>
  )
}

function ProductDemo() {
  const [active, setActive] = useState(0)
  const nodes = useRef([])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.step))
      })
    }, { threshold: 0.6, rootMargin: '-15% 0px -15% 0px' })
    nodes.current.forEach((node) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="demo-section" aria-label="How WebWatch responds to downtime">
      <div className="section-head centered">
        <span className="eyebrow">See it in action</span>
        <h2>From up, to down, to back up.</h2>
      </div>
      <div className="demo-grid">
        <div className="demo-frame-wrap"><MockBrowser status={DEMO_STEPS[active].status} /></div>
        <div className="demo-captions">
          {DEMO_STEPS.map((step, index) => (
            <div key={step.title} ref={(node) => { nodes.current[index] = node }} data-step={index} className={`demo-caption ${active === index ? 'active' : ''}`}>
              <span className={`status-dot ${step.status === 'down' ? 'down' : 'up'}`} />
              <div><h3>{step.title}</h3><p>{step.caption}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function LiveCheck() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await api('/api/check', { method: 'POST', body: JSON.stringify({ url }) })
      setResult(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="live-check-section" id="try-it">
      <div className="section-head centered">
        <span className="eyebrow">Try it now</span>
        <h2>Check any website, right now.</h2>
        <p>No account needed for a one-time check.</p>
      </div>
      <form className="live-check-card" onSubmit={submit}>
        <input type="text" inputMode="url" placeholder="example.com" value={url} onChange={(event) => setUrl(event.target.value)} required aria-label="Website URL to check" />
        <button className="primary pill" disabled={loading}>{loading ? 'Checking…' : 'Check'}</button>
      </form>
      {error && <p className="form-error centered-error">{error}</p>}
      {result && (
        <div className={`live-check-result ${result.limited ? 'limited' : result.isUp ? 'up' : 'down'}`}>
          <span className={`status-dot ${result.limited ? 'limited' : result.isUp ? 'up' : 'down'}`} />
          <b>{result.isUp ? 'Up' : 'Down'}</b>
          <span>{result.statusCode ?? '—'}</span>
          <span>{result.responseTimeMs} ms</span>
          {(result.note || result.error) && <small>{result.note || result.error}</small>}
        </div>
      )}
    </section>
  )
}

function FeatureGrid() {
  return (
    <section className="features-section">
      <div className="section-head centered">
        <span className="eyebrow">Features</span>
        <h2>Everything you need, nothing you don't.</h2>
      </div>
      <div className="feature-grid">
        {FEATURES.map((feature) => (
          <RevealCard key={feature.title} className="feature-card">
            <h3>{feature.title}{feature.badge && <span className="badge-soon">{feature.badge}</span>}</h3>
            <p>{feature.desc}</p>
          </RevealCard>
        ))}
      </div>
    </section>
  )
}

function PricingSection({ onGetStarted }) {
  return (
    <section className="pricing-section" id="pricing">
      <div className="section-head centered">
        <span className="eyebrow">Pricing</span>
        <h2>Simple yearly pricing.</h2>
      </div>
      <PlanCards onChoose={() => onGetStarted('register')} />
    </section>
  )
}

function CheckIcon() {
  return <svg className="plan-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

// The two plans side by side, used on the landing page, the dashboard and the plan picker.
function PlanCards({ onChoose, currentPlan = null, loadingPlan = '' }) {
  return (
    <>
      <div className="plan-cards">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id
          const label = isCurrent ? 'Current plan'
            : loadingPlan === plan.id ? 'Opening checkout…'
              : currentPlan ? `Switch to ${plan.name}` : `Get ${plan.name} for $${plan.priceUsd}`
          return (
            <article className={`plan-card${plan.featured ? ' featured' : ''}`} key={plan.id}>
              <div className="plan-card-head"><h3>{plan.name}</h3>{plan.featured && <span className="plan-card-badge">Best value</span>}</div>
              <div className="plan-card-price"><strong>${plan.priceUsd}</strong><span>/year</span></div>
              <p className="plan-card-tagline">{plan.tagline}</p>
              <ul>{planFeatures(plan).map((feature) => <li key={feature.text} className={feature.highlight ? 'plan-extra' : undefined}><CheckIcon />{feature.text}</li>)}</ul>
              <button type="button" className="plan-card-button" onClick={() => onChoose(plan.id)} disabled={Boolean(loadingPlan) || isCurrent}>{label}</button>
            </article>
          )
        })}
      </div>
      <p className="plan-cards-note">Billed yearly through Dodo Payments. Renews automatically, cancel anytime.</p>
    </>
  )
}

// Starts Dodo checkout for a plan, or switches plans in place when the user already pays.
function useCheckout(onChanged) {
  const [loadingPlan, setLoadingPlan] = useState('')
  const [error, setError] = useState('')

  async function choose(planId) {
    setLoadingPlan(planId)
    setError('')
    try {
      const data = await api('/api/billing/create-checkout', { method: 'POST', body: JSON.stringify({ plan: planId }) })
      if (data.checkoutUrl) { window.location.assign(data.checkoutUrl); return }
      if (data.changed) { setLoadingPlan(''); onChanged?.(data.message); return }
      throw new Error('Could not start checkout. Please try again.')
    } catch (err) {
      setError(err.message)
      setLoadingPlan('')
    }
  }

  return { loadingPlan, error, choose }
}

function GuidesAndFaq() {
  return (
    <section className="guides-faq-section" id="guides">
      <div className="guides-col">
        <span className="eyebrow">Guides</span>
        <h2>How it works.</h2>
        <div className="guides-list">
          {GUIDE_TEASERS.map((guide) => (
            <RevealCard key={guide.slug} as="a" className="guide-card" href={`/guides/${guide.slug}/`}>
              <h3>{guide.title}</h3>
              <p>{guide.desc}</p>
            </RevealCard>
          ))}
        </div>
        <a className="view-all-link" href="/guides/">View all guides →</a>
      </div>
      <div className="faq-col">
        <span className="eyebrow">FAQ</span>
        <h2>Questions, answered.</h2>
        <div className="faq-list">
          {FAQS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="brand small"><span className="brand-mark"><WebWatchMark /></span><span>webwatch</span></div>
      <nav>
        <a href="/guides/">Guides</a>
        <a href="/tools/website-down-checker/">Down checker</a>
        <a href="/tools/uptime-calculator/">Uptime calculator</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Service terms</a>
        <a href="https://github.com/gouravj25551-afk/webwatch" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://x.com/gourav_jain_7" target="_blank" rel="noreferrer">X</a>
      </nav>
      <small>© {new Date().getFullYear()} WebWatch.</small>
    </footer>
  )
}

function Landing({ onGetStarted, apiOnline }) {
  const [heroRef, heroVisible] = useReveal()
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="brand"><span className="brand-mark"><WebWatchMark /></span><span>webwatch</span></div>
        <nav className="nav-links">
          <a href="#guides">Guides</a>
          <a href="#pricing">Pricing</a>
          <button type="button" className="text-button" onClick={() => onGetStarted('login')}>Log in</button>
          <button type="button" className="primary pill nav-cta" onClick={() => onGetStarted('register')}>
            <span className="cta-full">Start monitoring</span>
            <span className="cta-short">Get started</span>
          </button>
        </nav>
      </header>

      <main>
      <section className="hero" ref={heroRef}>
        <span className={`api-pill hero-pill ${apiOnline ? 'online' : 'offline'}`}><i />{apiOnline ? 'All systems normal' : 'API offline'}</span>
        <p className="hero-wordmark"><span className="brand-mark"><WebWatchMark /></span>meet webwatch.</p>
        <h1 className="hero-pitch">Know the second your site goes down.</h1>
        <p className="hero-sub">Checks every 5 minutes, alerts you by email the moment something breaks, and tells you the second it&apos;s back.</p>
        <button type="button" className="primary pill large" onClick={() => onGetStarted('register')}>Start monitoring</button>
        <p className="tiny">From $5/year for 2 sites · Email alerts · Cancel anytime</p>
        <p className="tiny mobile-login-link">Already have an account? <button type="button" onClick={() => onGetStarted('login')}>Log in</button></p>
        <div className={`hero-preview reveal ${heroVisible ? 'is-visible' : ''}`}><MockBrowser status="up" /></div>
      </section>

      <ProductDemo />
      <LiveCheck />
      <FeatureGrid />
      <PricingSection onGetStarted={onGetStarted} />
      <GuidesAndFaq />
      </main>
      <LandingFooter />
    </div>
  )
}

/* ---------- Auth ---------- */

function AuthScreen({ onAuthenticated, onBack, apiOnline, accountEmailsEnabled, initialMode }) {
  const [mode, setMode] = useState(initialMode || 'register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      if (mode === 'forgot') {
        const data = await api('/api/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        })
        setMessage(data.message)
        return
      }
      const data = await api(`/api/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (data.verificationRequired) {
        setMessage(data.message)
        setMode('login')
      } else {
        onAuthenticated(data.user)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page simple">
      <header className="landing-nav">
        <button type="button" className="brand as-link" onClick={onBack}><span className="brand-mark"><WebWatchMark /></span><span>webwatch</span></button>
        <span className={`api-pill ${apiOnline ? 'online' : 'offline'}`}><i />{apiOnline ? 'API online' : 'API offline'}</span>
      </header>
      <main className="auth-layout-simple">
        <section className="auth-card">
          <div className="auth-tabs">
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button>
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log in</button>
          </div>
          <h2>{mode === 'register' ? 'Start site monitoring' : mode === 'forgot' ? 'Reset your password' : 'Welcome back'}</h2>
          <p className="subtle">{mode === 'register' ? 'Create an account to manage your site monitors.' : mode === 'forgot' ? 'We will email you a secure reset link.' : 'Log in to see your monitors.'}</p>
          <form onSubmit={submit}>
            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required /></label>
            {mode !== 'forgot' && <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 10 characters" minLength="10" maxLength="72" required /></label>}
            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}
            <button className="primary pill wide" disabled={loading || !apiOnline}>{loading ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Log in'}</button>
          </form>
          {mode === 'login' && accountEmailsEnabled && <button className="auth-link" onClick={() => { setMode('forgot'); setError(''); setMessage('') }}>Forgot password?</button>}
          {mode === 'forgot' && <button className="auth-link" onClick={() => { setMode('login'); setError(''); setMessage('') }}>Back to login</button>}
          <p className="tiny">Simple monitoring, without the noise.</p>
        </section>
      </main>
      <footer className="legal-links"><a href="/privacy">Privacy</a><a href="/terms">Service terms</a><a href="https://github.com/gouravj25551-afk/webwatch" target="_blank" rel="noreferrer">GitHub</a><a href="https://x.com/gourav_jain_7" target="_blank" rel="noreferrer">X</a></footer>
    </div>
  )
}

function AccountAction({ type, token, apiOnline, onAuthenticated, onDone }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const isLinkCheck = type === 'verify' || type === 'alertVerify' || type === 'teamVerify'
  const [loading, setLoading] = useState(isLinkCheck)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!isLinkCheck) return
    const endpoint = { verify: '/api/auth/verify-email', alertVerify: '/api/monitors/verify-alert-email', teamVerify: '/api/team-alerts/verify' }[type]
    api(endpoint, { method: 'POST', body: JSON.stringify({ token }) })
      .then((data) => {
        setMessage(data.message)
        if (data.user) onAuthenticated(data.user)
        window.history.replaceState({}, document.title, window.location.pathname)
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [type, token, onAuthenticated, isLinkCheck])

  async function resetPassword(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const data = await api('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      })
      setMessage(data.message)
      onAuthenticated(data.user)
      window.history.replaceState({}, document.title, window.location.pathname)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page simple">
      <header className="landing-nav"><div className="brand"><span className="brand-mark"><WebWatchMark /></span><span>webwatch</span></div><span className={`api-pill ${apiOnline ? 'online' : 'offline'}`}><i />{apiOnline ? 'API online' : 'API offline'}</span></header>
      <main className="account-action-layout">
        <section className="auth-card account-action-card">
          <span className="eyebrow">{type === 'teamVerify' ? 'Team alerts' : 'Account security'}</span>
          <h2>{type === 'verify' ? 'Verifying your email' : type === 'alertVerify' ? 'Confirming alert email' : type === 'teamVerify' ? (message ? "You're on the alert list" : 'Confirming team alerts') : 'Choose a new password'}</h2>
          {isLinkCheck && loading && <p className="subtle">Checking your secure link…</p>}
          {type === 'reset' && !message && (
            <form onSubmit={resetPassword}>
              <label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="10" maxLength="72" required /></label>
              <label>Confirm password<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength="10" maxLength="72" required /></label>
              <button className="primary pill wide" disabled={loading || !apiOnline}>{loading ? 'Updating…' : 'Update password'}</button>
            </form>
          )}
          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}{type === 'alertVerify' || type === 'teamVerify' ? '' : ' Opening your dashboard…'}</p>}
          {message && type === 'teamVerify' && <button className="auth-link" onClick={onDone}>Continue to WebWatch</button>}
          {error && <button className="auth-link" onClick={onDone}>Back to login</button>}
        </section>
      </main>
    </div>
  )
}

/* ---------- Dashboard ---------- */

function PlanPickerModal({ open, onClose, billingSummary, onChanged }) {
  const { loadingPlan, error, choose } = useCheckout((message) => { onChanged?.(message); onClose() })

  if (!open) return null
  const currentPlan = billingSummary?.paid ? billingSummary.plan : null

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal checkout-modal plan-picker" role="dialog" aria-modal="true" aria-labelledby="plan-picker-title">
        <button className="icon-button close" onClick={onClose} aria-label="Close">×</button>
        <span className="eyebrow">WebWatch plans</span>
        <h2 id="plan-picker-title">{currentPlan ? 'Change your plan' : 'Choose a plan to start monitoring'}</h2>

        <PlanCards onChoose={choose} currentPlan={currentPlan} loadingPlan={loadingPlan} />

        {error && <p className="form-error">{error}</p>}
        <div className="dodo-badge"><span>🔒 Secure checkout by Dodo Payments</span></div>
      </section>
    </div>
  )
}

function BillingPanel({ billingSummary, onChoosePlan }) {
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')
  if (!billingSummary) return null

  async function manage() {
    setOpening(true)
    setError('')
    try {
      const data = await api('/api/billing/portal', { method: 'POST' })
      window.location.assign(data.url)
    } catch (err) {
      setError(err.message)
      setOpening(false)
    }
  }

  const { plan, planName, paid, renewsAt, cancelAtPeriodEnd, planStatus, monitorLimit, activeMonitorsCount, canManageBilling } = billingSummary
  const renewal = renewsAt ? new Date(renewsAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : null
  const detail = !plan ? (activeMonitorsCount > 0 ? 'No plan. Your websites are paused until you choose one.' : 'No plan yet. Choose one to start monitoring.')
    : !paid ? `Early access: ${monitorLimit} website free, as a thank-you for joining early.`
      : planStatus === 'past_due' ? 'Your last payment failed. Update your card to keep monitoring.'
        : cancelAtPeriodEnd ? `Cancelled. Monitoring stops on ${renewal}.`
          : renewal ? `Renews on ${renewal}.` : 'Active.'

  return (
    <section className="billing-panel" id="billing">
      <div>
        <span className="eyebrow">Plan</span>
        <h2>{planName || 'No plan'} <small>{activeMonitorsCount} of {monitorLimit} websites used</small></h2>
        <p className={planStatus === 'past_due' ? 'down-text' : 'subtle'}>{detail}</p>
        {error && <p className="form-error">{error}</p>}
      </div>
      <div className="billing-actions">
        {plan !== 'pro' && <button className="primary pill" onClick={onChoosePlan}>{paid ? 'Upgrade to Pro' : 'Choose a plan'}</button>}
        {paid && plan === 'pro' && <button className="secondary pill" onClick={onChoosePlan}>Change plan</button>}
        {canManageBilling && <button className="secondary pill" onClick={manage} disabled={opening}>{opening ? 'Opening…' : 'Manage billing'}</button>}
      </div>
    </section>
  )
}

function AddMonitor({ user, billingSummary, onCreated, onRefreshBilling }) {
  const [open, setOpen] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [form, setForm] = useState({ name: '', url: '', alertEmail: user.email, alertOnDown: true, alertOnRecovery: true, intervalMinutes: 5 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const availableSlots = billingSummary ? billingSummary.availableSlots : 0
  const atProLimit = billingSummary?.plan === 'pro' && availableSlots <= 0

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await api('/api/monitors', { method: 'POST', body: JSON.stringify(form) })
      onCreated(data.monitor)
      if (onRefreshBilling) onRefreshBilling()
      setForm({ name: '', url: '', alertEmail: user.email, alertOnDown: true, alertOnRecovery: true, intervalMinutes: 5 })
      setOpen(false)
    } catch (requestError) {
      if (requestError.status === 402 || (requestError.data && requestError.data.requiresPayment)) {
        setOpen(false)
        setShowPaywall(true)
      } else {
        setError(requestError.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="dashboard-cta-row">
        {atProLimit ? (
          <button className="secondary pill" disabled>All 5 websites in use</button>
        ) : availableSlots > 0 ? (
          <button className="primary pill" onClick={() => setOpen(true)}>+ Add monitor</button>
        ) : (
          <button className="primary pill" onClick={() => setShowPaywall(true)}>
            {billingSummary?.plan ? '+ Upgrade for more websites' : '+ Choose a plan'}
          </button>
        )}
      </div>

      <PlanPickerModal open={showPaywall} onClose={() => setShowPaywall(false)} billingSummary={billingSummary} onChanged={onRefreshBilling} />

      {open && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-title">
            <button className="icon-button close" onClick={() => setOpen(false)} aria-label="Close">×</button>
            <span className="eyebrow">New monitor</span>
            <h2 id="add-title">Monitor a website or API</h2>
            <form onSubmit={submit}>
              <label>Monitor name <small>optional</small><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="My portfolio" /></label>
              <label>
                Website or API URL
                <input
                  type="text"
                  inputMode="url"
                  value={form.url}
                  onChange={(event) => setForm({ ...form, url: event.target.value })}
                  placeholder="example.com"
                  required
                />
                <small>https:// will be added automatically if you leave it out.</small>
              </label>
              <label>Alert email <small>Use your account email or another address you control.</small><input type="email" value={form.alertEmail} onChange={(event) => setForm({ ...form, alertEmail: event.target.value })} required /></label>
              <div className="alert-preferences">
                <span>Send me:</span>
                <label><input type="checkbox" checked={form.alertOnDown} onChange={(event) => setForm({ ...form, alertOnDown: event.target.checked })} /> Downtime alerts</label>
                <label><input type="checkbox" checked={form.alertOnRecovery} onChange={(event) => setForm({ ...form, alertOnRecovery: event.target.checked })} /> Recovery alerts</label>
              </div>
              {form.alertEmail.trim().toLowerCase() !== user.email.toLowerCase() && <p className="subtle">We will send a confirmation link to this address. Monitoring starts after it is confirmed.</p>}
              <label>Check every<select value={form.intervalMinutes} onChange={(event) => setForm({ ...form, intervalMinutes: Number(event.target.value) })}><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option></select></label>
              {error && <p className="form-error">{error}</p>}
              <div className="modal-actions"><button type="button" className="secondary pill" onClick={() => setOpen(false)}>Cancel</button><button className="primary pill" disabled={loading}>{loading ? 'Creating and checking…' : 'Start monitoring'}</button></div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

function Sparkline({ monitorId }) {
  const [points, setPoints] = useState(null)

  useEffect(() => {
    let active = true
    // The sparkline draws 20 points, so ask for 20 checks instead of up to 500.
    api(`/api/monitors/${monitorId}/history?days=7&limit=20`)
      .then((data) => {
        if (!active) return
        setPoints(data.checks.slice(0, 20).reverse().map((check) => ({ v: check.responseTimeMs, up: check.isUp })))
      })
      .catch(() => active && setPoints([]))
    return () => { active = false }
  }, [monitorId])

  if (!points || points.length < 2) return <span className="sparkline sparkline-empty" aria-hidden="true" />

  const width = 72
  const height = 24
  const max = Math.max(...points.map((point) => point.v), 1)
  const step = width / (points.length - 1)
  const coords = points.map((point, index) => `${(index * step).toFixed(1)},${(height - (point.v / max) * height * 0.8 - 3).toFixed(1)}`).join(' ')
  const last = points[points.length - 1]

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={coords} fill="none" stroke={last.up ? 'var(--up)' : 'var(--down)'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// A monitor outside the user's plan is not checked, so never show its last result as current.
function effectiveStatus(monitor) {
  return monitor.planPaused ? 'PAUSED' : monitor.status
}

function MonitorCard({ monitor, busy, onCheck, onTestAlert, onToggle, onDelete, onHistory }) {
  const status = effectiveStatus(monitor)
  return (
    <article className="monitor-card">
      <div className="monitor-head">
        <div className={`status-dot ${status.toLowerCase()}`} />
        <div className="monitor-title"><h3>{monitor.name}</h3><a href={monitor.url} target="_blank" rel="noreferrer">{monitor.url}</a></div>
        <Sparkline monitorId={monitor.id} />
        <span className={`status-badge ${status.toLowerCase()}`}>{statusLabel(status)}</span>
      </div>
      <div className="monitor-metrics">
        <div><span>30-day uptime</span><strong>{monitor.uptimePercentage == null ? '—' : `${monitor.uptimePercentage}%`}</strong></div>
        <div><span>Response</span><strong>{monitor.lastResponseTimeMs == null ? '—' : `${monitor.lastResponseTimeMs} ms`}</strong></div>
        <div><span>HTTP</span><strong>{monitor.lastStatusCode ?? '—'}</strong></div>
        <div><span>Last checked</span><strong>{formatDate(monitor.lastCheckedAt)}</strong></div>
      </div>
      {monitor.planPaused
        ? <p className="monitor-error">Not being checked: this website is outside your plan. Choose a plan or upgrade to resume checks.</p>
        : monitor.lastError && <p className="monitor-error">{monitor.lastError}</p>}
      <div className="monitor-footer">
        <span>Every {monitor.intervalMinutes} min · Alerts to {monitor.alertEmail}{monitor.alertEmailVerified ? '' : ' (confirmation pending)'}</span>
        <div className="card-actions">
          <button className="text-button" onClick={() => onHistory(monitor)} disabled={busy}>History</button>
          <button className="text-button" onClick={() => onCheck(monitor.id)} disabled={busy || !monitor.enabled || monitor.planPaused}>{busy ? 'Working…' : 'Check now'}</button>
          <button className="text-button" onClick={() => onTestAlert(monitor.id)} disabled={busy || !monitor.alertEmailVerified}>{busy ? 'Working…' : 'Test alert'}</button>
          <button className="text-button" onClick={() => onToggle(monitor)} disabled={busy}>{monitor.enabled ? 'Pause' : 'Resume'}</button>
          <button className="text-button danger" onClick={() => onDelete(monitor)} disabled={busy}>Delete</button>
        </div>
      </div>
    </article>
  )
}

// Pro: teammates who get every alert once they confirm by email. Other plans see an upgrade prompt.
function TeamAlerts({ billingSummary, onChoosePlan }) {
  const isPro = billingSummary?.paid === true && billingSummary?.plan === 'pro'
  const [team, setTeam] = useState({ allowed: 0, recipients: [] })
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await api('/api/team-alerts')
      setTeam({ allowed: data.allowed, recipients: data.recipients })
    } catch (requestError) { setError(requestError.message) }
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- load remote team list once the plan is known
    if (isPro) load()
  }, [isPro, load])

  async function invite(address) {
    setBusy(true); setError(''); setMessage('')
    try {
      const data = await api('/api/team-alerts', { method: 'POST', body: JSON.stringify({ email: address }) })
      setMessage(data.message)
      setEmail('')
      await load()
    } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }

  async function remove(recipient) {
    if (!window.confirm(`Stop sending alerts to ${recipient.email}?`)) return
    setBusy(true); setError(''); setMessage('')
    try {
      await api(`/api/team-alerts/${recipient.id}`, { method: 'DELETE' })
      await load()
    } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }

  if (!isPro) {
    return (
      <div className="alert-channel">
        <div><b>Team alerts</b><p>Loop in up to 4 teammates.</p></div>
        <div className="channel-actions"><span className="channel-tag pro">Pro</span><button type="button" className="secondary pill" onClick={onChoosePlan}>Upgrade</button></div>
      </div>
    )
  }

  const used = team.recipients.length
  const anyConfirmed = team.recipients.some((recipient) => recipient.verified)
  return (
    <div className="alert-channel team-channel">
      <div className="team-head">
        <div><b>Team alerts</b><p>{used ? `${used} of ${team.allowed} teammates added.` : `Loop in up to ${team.allowed} teammates.`}</p></div>
        <span className={`channel-tag${anyConfirmed ? ' active' : ' pro'}`}>{anyConfirmed ? 'Active' : 'Pro'}</span>
      </div>
      {used > 0 && (
        <ul className="team-list">
          {team.recipients.map((recipient) => (
            <li key={recipient.id}>
              <span className="team-email">{recipient.email}</span>
              <small className={recipient.verified ? 'up-text' : 'subtle'}>{recipient.verified ? 'Confirmed' : 'Waiting for confirmation'}</small>
              {!recipient.verified && <button type="button" className="text-button" onClick={() => invite(recipient.email)} disabled={busy}>Resend</button>}
              <button type="button" className="text-button danger" onClick={() => remove(recipient)} disabled={busy}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {used < team.allowed && (
        <form className="team-form" onSubmit={(event) => { event.preventDefault(); invite(email) }}>
          <input type="email" placeholder="teammate@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required aria-label="Teammate email" />
          <button className="primary pill" disabled={busy}>{busy ? 'Sending…' : 'Add teammate'}</button>
        </form>
      )}
      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}
    </div>
  )
}

function IntegrationsPanel({ slackEnabled: billingEnabled, billingSummary, onChoosePlan }) {
  const [slack, setSlack] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await api('/api/integrations')
      setSlack(data.slack)
      setError('')
    } catch (requestError) { setError(requestError.message) } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function connect() {
    setSaving(true); setError(''); setMessage('')
    try {
      const data = await api('/api/integrations/slack/connect')
      window.location.assign(data.authorizeUrl)
    } catch (requestError) { setError(requestError.message) } finally { setSaving(false) }
  }

  async function remove() {
    if (!window.confirm('Disconnect Slack for your account?')) return
    setSaving(true); setError(''); setMessage('')
    try {
      await api('/api/integrations/slack', { method: 'DELETE' })
      setMessage('Slack has been disconnected.')
      await load()
    } catch (requestError) { setError(requestError.message) } finally { setSaving(false) }
  }

  return (
    <section className="integrations-panel" id="integrations">
      <div className="integration-heading"><div><span className="eyebrow">Alerts</span><h2>Stay in the loop</h2><p>{billingEnabled ? 'Connect Slack, choose a channel, and WebWatch will deliver alerts there.' : 'We check three times before we alert you.'}</p></div>{billingEnabled && slack?.configured && <span className="status-badge up">Slack connected</span>}</div>
      {!billingEnabled ? (
        <div className="alert-channels">
          <div className="alert-channel"><div><b>Email</b><p>When a site goes down, and when it's back.</p></div><span className="channel-tag active">Active</span></div>
          <TeamAlerts billingSummary={billingSummary} onChoosePlan={onChoosePlan} />
          <div className="alert-channel"><div><b>Slack</b><p>Alerts in your channel.</p></div><span className="channel-tag">Coming soon</span></div>
        </div>
      ) : loading ? <p className="subtle">Loading integrations…</p> : slack?.configured ? <div className="integration-connected"><span>Slack alerts are on for your monitors.</span><button className="text-button danger" onClick={remove} disabled={saving}>{saving ? 'Working…' : 'Disconnect Slack'}</button></div> : (
        <div className="integration-form"><div><b>Slack</b><p>Authorize WebWatch, then select the channel that should receive your alerts.</p></div><button type="button" className="primary pill" onClick={connect} disabled={saving}>{saving ? 'Opening Slack…' : 'Connect Slack'}</button></div>
      )}
      {billingEnabled && !slack?.configured && <p className="subtle">No webhook URL to copy or share.</p>}
      {billingEnabled && <div className="alert-channels"><TeamAlerts billingSummary={billingSummary} onChoosePlan={onChoosePlan} /></div>}
      {error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}
    </section>
  )
}

function HistoryPanel({ monitor, onClose }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api(`/api/monitors/${monitor.id}/history?days=7`).then(setData).catch((requestError) => setError(requestError.message))
  }, [monitor.id])

  const chartChecks = data ? [...data.checks].reverse().slice(-36) : []
  const maxTime = Math.max(...chartChecks.map((check) => check.responseTimeMs), 1)

  return (
    <div className="modal-backdrop">
      <section className="modal history-modal" role="dialog" aria-modal="true">
        <button className="icon-button close" onClick={onClose} aria-label="Close">×</button>
        <span className="eyebrow">7-day history</span>
        <h2>{monitor.name}</h2>
        {error && <p className="form-error">{error}</p>}
        {!data && !error && <p className="subtle">Loading history…</p>}
        {data && (
          <>
            <div className="history-summary"><div><span>Uptime</span><strong>{data.uptimePercentage == null ? '—' : `${data.uptimePercentage}%`}</strong></div><div><span>Checks</span><strong>{data.checks.length}</strong></div><div><span>Incidents</span><strong>{data.incidents.length}</strong></div></div>
            <div className="chart-wrap"><div className="chart-label"><span>Response time</span><span>{chartChecks.length} recent checks</span></div><div className="bar-chart">{chartChecks.length ? chartChecks.map((check) => <div key={check.id} className={`bar ${check.isUp ? 'up' : 'down'}`} style={{ height: `${Math.max((check.responseTimeMs / maxTime) * 100, 8)}%` }} title={`${check.responseTimeMs} ms · ${check.statusCode || check.error}`} />) : <p className="empty-small">No checks recorded yet.</p>}</div></div>
            <div className="history-columns">
              <div><h3>Recent checks</h3><div className="event-list">{data.checks.slice(0, 8).map((check) => <div className="event-row" key={check.id}><i className={check.isUp ? 'up' : 'down'} /><span>{formatDate(check.checkedAt)}</span><b>{check.statusCode ?? 'Error'}</b><span>{check.responseTimeMs} ms</span></div>)}</div></div>
              <div><h3>Incidents</h3><div className="incident-list">{data.incidents.length ? data.incidents.map((incident) => <div className="incident" key={incident.id}><b>{incident.resolvedAt ? 'Resolved' : 'Ongoing'}</b><span>Started {formatDate(incident.startedAt)}</span><small>{incident.startReason}</small>{incident.notifications?.map((notification) => <small key={notification.id} className={notification.status === 'FAILED' ? 'down-text' : undefined}>{notification.type === 'recovery' ? 'Recovery' : 'Down'} alert {notification.status === 'FAILED' ? `failed after ${notification.attempts} ${notification.attempts === 1 ? 'try' : 'tries'}` : 'sent'}</small>)}</div>) : <p className="empty-small">No incidents in this period.</p>}</div></div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

function Dashboard({ user, onLogout, apiOnline }) {
  const [monitors, setMonitors] = useState([])
  const [billingSummary, setBillingSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [historyMonitor, setHistoryMonitor] = useState(null)
  const [showBuyModal, setShowBuyModal] = useState(false)
  const [notice, setNotice] = useState('')
  const checkout = useCheckout((message) => { setNotice(message); loadData(true) })

  async function loadData(silent = false) {
    if (!silent) setLoading(true)
    try {
      const [monitorsData, billingData] = await Promise.all([
        api('/api/monitors'),
        api('/api/billing/summary').catch(() => null),
      ])
      setMonitors(monitorsData.monitors)
      if (billingData) setBillingSummary(billingData)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- load remote dashboard data after mount
    loadData(true).finally(() => setLoading(false))
    // Checks run every 5+ minutes, so refreshing once a minute is plenty. Hidden tabs don't poll at
    // all (each poll costs Worker requests and database reads) and catch up as soon as they're shown.
    const refreshIfVisible = () => { if (document.visibilityState === 'visible') loadData(true) }
    const timer = setInterval(refreshIfVisible, 60_000)
    document.addEventListener('visibilitychange', refreshIfVisible)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refreshIfVisible) }
  }, [])

  const stats = useMemo(() => ({
    up: monitors.filter((monitor) => effectiveStatus(monitor) === 'UP').length,
    down: monitors.filter((monitor) => effectiveStatus(monitor) === 'DOWN').length,
    paused: monitors.filter((monitor) => effectiveStatus(monitor) === 'PAUSED').length,
  }), [monitors])

  async function action(id, request) {
    setBusyId(id)
    setError('')
    try {
      const data = await request()
      await loadData(true)
      return data
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  function deleteMonitor(monitor) {
    if (!window.confirm(`Delete ${monitor.name} and all its history?`)) return
    action(monitor.id, () => api(`/api/monitors/${monitor.id}`, { method: 'DELETE' }))
  }

  const slackEnabled = billingSummary?.slackEnabled === true
  const availableSlots = billingSummary ? billingSummary.availableSlots : 0

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand inverse"><span className="brand-mark"><WebWatchMark /></span><span>webwatch</span></div>
        <nav>
          <a className="active" href="#monitors">Monitors <span>{monitors.length}</span></a>
          <a href="#incidents">Incidents <span>{stats.down}</span></a>
          <a href="#integrations">Integrations</a>
        </nav>

        <div className="sidebar-bottom">
          <span className={`api-pill dark ${apiOnline ? 'online' : 'offline'}`}><i />{apiOnline ? 'System online' : 'API offline'}</span>
          <p>{user.email}</p>
          <button onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">Monitoring workspace</span>
            <h1>Website health, at a glance.</h1>
            <p>Every monitor gets uptime checks, response history, and downtime alerts.</p>
          </div>
          <AddMonitor
            user={user}
            billingSummary={billingSummary}
            onCreated={(monitor) => setMonitors((current) => [monitor, ...current])}
            onRefreshBilling={() => loadData(true)}
          />
        </header>

        <section className="stat-grid stat-grid-simple">
          <article><span>Websites</span><strong>{monitors.length}</strong></article>
          <article><span>Operational</span><strong className="up-text">{stats.up}</strong></article>
          <article><span>Needs attention</span><strong className="down-text">{stats.down}</strong></article>
        </section>

        {error && <p className="page-error">{error}</p>}
        {notice && <p className="form-success page-notice">{notice}</p>}

        <BillingPanel billingSummary={billingSummary} onChoosePlan={() => setShowBuyModal(true)} />

        <IntegrationsPanel slackEnabled={slackEnabled} billingSummary={billingSummary} onChoosePlan={() => setShowBuyModal(true)} />

        <section className="monitor-list" id="monitors">
          {loading && <div className="empty-state"><span className="spinner dark-spinner" /><h2>Loading monitors…</h2></div>}

          {!loading && !monitors.length && billingSummary?.monitorLimit === 0 && (
            <div className="plan-empty">
              <span className="eyebrow">Get started</span>
              <h2>Pick a plan to start monitoring.</h2>
              <p className="subtle">Add your websites right after checkout.</p>
              <PlanCards onChoose={checkout.choose} loadingPlan={checkout.loadingPlan} />
              {checkout.error && <p className="form-error">{checkout.error}</p>}
            </div>
          )}

          {!loading && !monitors.length && availableSlots > 0 && (
            <div className="empty-state">
              <span className="empty-icon"><WebWatchMark /></span>
              <h2>Nothing to watch yet</h2>
              <p>Add a website when you are ready.</p>
              <div className="empty-state-cta">
                <AddMonitor user={user} billingSummary={billingSummary} onCreated={(monitor) => setMonitors((current) => [monitor, ...current])} onRefreshBilling={() => loadData(true)} />
              </div>
            </div>
          )}

          {monitors.map((monitor) => (
            <MonitorCard key={monitor.id} monitor={monitor} busy={busyId === monitor.id} onHistory={setHistoryMonitor} onCheck={(id) => action(id, () => api(`/api/monitors/${id}/check`, { method: 'POST' }))} onTestAlert={(id) => action(id, async () => { const data = await api(`/api/monitors/${id}/test-alert`, { method: 'POST' }); setNotice(data.message); return data })} onToggle={(item) => action(item.id, () => api(`/api/monitors/${item.id}`, { method: 'PATCH', body: JSON.stringify({ enabled: !item.enabled }) }))} onDelete={deleteMonitor} />
          ))}
        </section>
      </main>

      {historyMonitor && <HistoryPanel monitor={historyMonitor} onClose={() => setHistoryMonitor(null)} />}
      <PlanPickerModal open={showBuyModal} onClose={() => setShowBuyModal(false)} billingSummary={billingSummary} onChanged={(message) => { setNotice(message); loadData(true) }} />
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [view, setView] = useState('landing')
  const [authMode, setAuthMode] = useState('register')
  const [theme, setTheme] = useState(() => localStorage.getItem('webwatch-theme') || 'light')
  const [booting, setBooting] = useState(true)
  const [apiOnline, setApiOnline] = useState(false)
  const [capabilities, setCapabilities] = useState({ accountEmails: false })
  const [paymentToast, setPaymentToast] = useState(null)
  const [accountAction, setAccountAction] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('verify')) return { type: 'verify', token: params.get('verify') }
    if (params.get('reset')) return { type: 'reset', token: params.get('reset') }
    if (params.get('verify-alert')) return { type: 'alertVerify', token: params.get('verify-alert') }
    if (params.get('verify-team')) return { type: 'teamVerify', token: params.get('verify-team') }
    return null
  })

  const completeAccountAction = useCallback((authenticatedUser) => {
    setUser(authenticatedUser)
    setAccountAction(null)
  }, [])

  useEffect(() => { localStorage.setItem('webwatch-theme', theme) }, [theme])

  useEffect(() => {
    Promise.allSettled([
      fetch('/api/health').then(async (response) => ({ ok: response.ok, data: await response.json().catch(() => ({})) })),
      api('/api/auth/me'),
    ]).then(([health, session]) => {
      setApiOnline(health.status === 'fulfilled' && health.value.ok)
      if (health.status === 'fulfilled' && health.value.data.capabilities) setCapabilities(health.value.data.capabilities)
      if (session.status === 'fulfilled') setUser(session.value.user)
      setBooting(false)
    })

    // Check for Dodo Payments return query params
    const params = new URLSearchParams(window.location.search)
    if (params.get('payment') === 'cancelled') {
      // oxlint-disable-next-line react/set-state-in-effect -- one-time toast from the checkout redirect
      setPaymentToast('Checkout cancelled. You have not been charged.')
      window.history.replaceState({}, document.title, window.location.pathname)
    }
    if (params.get('payment') === 'return') {
      const paymentId = params.get('payment_id')

      api('/api/billing/verify-session', {
        method: 'POST',
        body: JSON.stringify({ paymentId }),
      })
        .then((res) => {
          if (res.fulfilled) {
            setPaymentToast(`⚡ Payment successful! Your ${res.planName || 'new'} plan is active.`)
          } else {
            setPaymentToast('Payment is processing. Your plan activates as soon as Dodo confirms it, usually within a minute.')
          }
        })
        .catch(() => {
          setPaymentToast('We could not confirm this payment yet. Please refresh shortly.')
        })
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname)
        })
    }
  }, [])

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setView('landing')
  }

  const rope = <ThemeRope theme={theme} onToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} />

  if (booting) return <div className={`app-shell theme-${theme}`}>{rope}<div className="boot-screen"><span className="brand-mark"><WebWatchMark /></span><p>Starting WebWatch…</p></div></div>

  if (accountAction) {
    return <div className={`app-shell theme-${theme}`}>{rope}<AccountAction {...accountAction} apiOnline={apiOnline} onAuthenticated={completeAccountAction} onDone={() => { setAccountAction(null); window.history.replaceState({}, document.title, window.location.pathname) }} /></div>
  }

  return (
    <div className={`app-shell theme-${theme}`}>
      {rope}
      {paymentToast && (
        <div className="toast-banner">
          <p>{paymentToast}</p>
          <button onClick={() => setPaymentToast(null)}>Dismiss</button>
        </div>
      )}
      {user
        ? <Dashboard user={user} onLogout={logout} apiOnline={apiOnline} />
        : view === 'landing'
          ? <Landing onGetStarted={(mode) => { setAuthMode(mode || 'register'); setView('auth') }} apiOnline={apiOnline} />
          : <AuthScreen onAuthenticated={setUser} onBack={() => setView('landing')} apiOnline={apiOnline} accountEmailsEnabled={capabilities.accountEmails} initialMode={authMode} />}
    </div>
  )
}

export default App
