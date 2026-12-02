import { state, esc } from '../state.js'
import { store } from '../store.js'
import { getLang } from '../i18n.js'
import { icon } from './icons.js'
import { modal } from './components.js'

export const NAV = {
  admin: [
    ['home', 'Overview', '/admin/index.html', 'home'],
    ['buses', 'Buses', '/admin/buses.html', 'bus'],
    ['routes', 'Routes', '/admin/routes.html', 'route'],
    ['sched', 'Schedules', '/admin/schedules.html', 'calendar'],
    ['book', 'Bookings', '/admin/bookings.html', 'ticket'],
    ['stu', 'Passengers', '/admin/students.html', 'users'],
    ['notice', 'Notices', '/admin/notices.html', 'bell'],
    ['msgs', 'Messages', '/admin/messages.html', 'mail']
  ],
  student: [
    ['sched', 'Bus schedules', '/user/schedules.html', 'calendar'],
    ['routes', 'Routes', '/user/routes.html', 'route'],
    ['mine', 'My bookings', '/user/bookings.html', 'ticket'],
    ['notice', 'Notices', '/user/notices.html', 'bell'],
    ['prof', 'My profile', '/user/profile.html', 'user']
  ]
}

const ROLE_LABEL = { admin: 'Admin', student: 'Passenger' }

export const authView = () => {
  const t = state.toast
  state.toast = null
  const reg = state.reg && state.role === 'student'
  const highlights = [
    ['ticket', 'Online seat booking', 'Pick your seat from a live seat map.'],
    ['shield', 'Secure role-based access', 'Separate portals for admin and riders.'],
    ['globe', 'Bangla & English', 'Switch language at any time.']
  ]
  return `<div class="auth-page">
    <aside class="auth-visual"><div class="auth-visual-inner">
      <a class="brand visual-brand" href="/index.html"><img class="logo-img auth-logo" src="/logo.png" alt="Bangla Enterprise Transport logo"> Bangla Enterprise Transport</a>
      <div class="auth-visual-copy"><span class="eyebrow">INTERCITY COACH TRAVEL</span><h2>Your next journey, made simpler.</h2><p>Track schedules, reserve a seat and travel with confidence — all from one place.</p></div>
      <div class="auth-highlights">${highlights.map(([ic, title, desc]) => `<div>${icon(ic, 18)}<span><b>${title}</b><small>${desc}</small></span></div>`).join('')}</div>
      <p class="auth-visual-foot">© 2026 Bangla Enterprise Transport. All rights reserved.</p>
    </div></aside>
    <div class="auth-content"><div class="auth-panel">
      <div class="auth-panel-top"><div class="brand-mark small">${icon('bus', 20)}</div><button class="lang-pill" data-a="lang">${icon('globe', 14)} ${getLang() === 'en' ? 'বাংলা' : 'English'}</button></div>
      <h1 class="auth-title">Bangla Enterprise Transport</h1><p class="muted auth-subtitle">Transport Management Portal</p>
      ${t ? `<div class="toast ${t.k}" role="status" aria-live="polite">${esc(t.t)}</div>` : ''}
      <div class="tabs"><button class="tab ${state.role === 'student' ? 'active' : ''}" data-a="role" data-id="student">${icon('user', 16)} Passenger</button><button class="tab ${state.role === 'admin' ? 'active' : ''}" data-a="role" data-id="admin">${icon('shield', 16)} Admin</button></div>
      <form data-f="${reg ? 'register' : 'login'}" class="auth-form">
        ${reg ? `<label>Full name</label><input name="name" required maxlength="100" autocomplete="name"><label>Passenger ID</label><input name="sid" required maxlength="40"><label>Phone (optional)</label><input name="phone" maxlength="20" autocomplete="tel">` : ''}
        <label>Email</label><div class="input-wrap">${icon('mail', 16)}<input name="email" type="email" required maxlength="190" autocomplete="email" placeholder="you@example.com"></div>
        <label>Password</label><div class="input-wrap">${icon('lock', 16)}<input name="pw" type="password" required minlength="${reg ? 8 : 1}" maxlength="100" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="••••••••"><button type="button" class="input-action" data-a="reveal" aria-label="Show password">${icon('info', 16)}</button></div>
        <button class="btn btn-block" type="submit">${reg ? 'Create account' : 'Sign in as ' + ROLE_LABEL[state.role]} ${icon('arrow', 17)}</button>
      </form>
      ${state.role === 'student' ? `<p class="auth-switch">${reg ? 'Already registered?' : 'New passenger?'} <a href="${reg ? '/login.html' : '/register.html'}">${reg ? 'Sign in' : 'Create an account'}</a></p>` : ''}
      ${store.mode === 'demo' && !reg ? `<div class="demo-note">${icon('info', 15)} Demo: ${state.role === 'admin' ? 'admin@banglaenterprise.com' : 'passenger@banglaenterprise.com'} / password</div>` : ''}
      <p class="auth-foot"><a href="/index.html">← Back to website</a></p>
      <p class="auth-foot muted">${store.mode === 'demo' ? 'Demo mode: data is saved only in this browser.' : 'Secure sign-in powered by Supabase.'}</p>
    </div></div>
  </div>`
}

export const portalShell = (view, content) => {
  const nav = NAV[state.me.role].map(([k, label, path, ic]) => `<a class="${view === k ? 'active' : ''}" href="${path}">${icon(ic, 18)}<span>${label}</span></a>`).join('')
  const current = (NAV[state.me.role].find(([k]) => k === view) || ['', 'Overview'])[1]
  const t = state.toast
  state.toast = null
  const initial = esc(String(state.me.name || '?').slice(0, 1).toUpperCase())
  return `<div class="portal-shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand side-brand" href="/index.html"><img class="logo-img side-logo" src="/logo.png" alt="Bangla Enterprise Transport logo"><span class="side-brand-name">Bangla Enterprise Transport</span></a>
      <div class="side-label">WORKSPACE</div>
      <nav class="side-links">${nav}</nav>
      <div class="side-foot"><div class="side-mode">${icon(store.mode === 'demo' ? 'info' : 'shield', 15)} ${store.mode === 'demo' ? 'Demo mode' : 'Live mode'}</div><button class="side-logout" data-a="logout">${icon('logout', 16)} Logout</button></div>
    </aside>
    <div class="nav-overlay" data-a="tognav"></div>
    <div class="portal-body">
      <header class="topbar">
        <button class="icon-btn menu-btn" data-a="tognav" aria-label="Open menu">${icon('menu', 20)}</button>
        <div class="crumbs"><span>${ROLE_LABEL[state.me.role]} Portal</span>${icon('arrow', 13)}<b>${current}</b></div>
        <div class="topbar-spacer"></div>
        <button class="icon-btn" data-a="lang" title="Toggle language">${icon('globe', 17)}</button>
        <div class="user-chip"><span class="user-avatar">${initial}</span><span class="user-info"><b>${esc(state.me.name)}</b><small>${ROLE_LABEL[state.me.role]}</small></span></div>
        <button class="btn btn-ghost btn-sm top-logout" data-a="logout">${icon('logout', 15)} Logout</button>
      </header>
      <main class="portal-main">${t ? `<div class="toast ${t.k}" role="status" aria-live="polite">${icon(t.k === 'e' ? 'alert' : 'check', 17)} ${esc(t.t)}</div>` : ''}${content}</main>
    </div>
    ${modal()}
  </div>`
}

const PUB = [
  ['/index.html', 'Home'], ['/schedules.html', 'Schedules'], ['/routes.html', 'Routes'],
  ['/notices.html', 'Notices'], ['/about.html', 'About'], ['/index.html#contact', 'Contact']
]

export const publicHeader = page => `<header class="site-header" id="top">
  <a class="brand" href="/index.html"><img class="logo-img" src="/logo.png" alt="Bangla Enterprise Transport logo"><span class="brand-text"><b>Bangla Enterprise Transport</b><small>Reliable journeys, every day</small></span></a>
  <button class="icon-btn menu-btn" data-a="tognav" aria-label="Open menu">${icon('menu', 19)}</button>
  <nav class="site-nav">${PUB.map(([href, label]) => `<a class="${href === '/' + page + '.html' ? 'active' : ''}" href="${href}">${label}</a>`).join('')}</nav>
  <div class="site-actions"><button class="icon-btn lang-icon" data-a="lang" title="Toggle language">${icon('globe', 17)}</button>${state.me
    ? `<a class="btn btn-nav" href="${state.me.role === 'admin' ? '/admin/index.html' : '/user/schedules.html'}">My portal</a><button class="btn btn-nav-primary" data-a="logout">Logout</button>`
    : `<a class="btn btn-nav" href="/login.html">${icon('user', 16)} Passenger Login</a><a class="btn btn-nav-primary" href="/login.html?role=admin">${icon('shield', 16)} Admin Login</a>`}</div>
</header>`

export const publicFooter = () => `<footer class="site-footer"><div class="footer-grid">
  <div><div class="brand footer-brand"><img class="logo-img" src="/logo.png" alt="Bangla Enterprise Transport logo"><span class="brand-text"><b>Bangla Enterprise Transport</b><small>Reliable journeys, every day</small></span></div><a href="/index.html#contact">Contact us</a></div>
  <div><h4>Quick Links</h4><a href="/schedules.html">Schedules</a><a href="/routes.html">Routes</a><a href="/notices.html">Notices</a><a href="/about.html">About</a></div>
  <div><h4>Help</h4><a href="/schedules.html">How to Book</a><a href="/user/bookings.html">Payment Record</a><a href="/about.html">FAQs</a><a href="/register.html">Register</a></div>
  <div><h4>Contact</h4><p class="muted">${icon('mail', 14)} Use the contact form to reach our team</p><p class="muted">${icon('phone', 14)} Bangladesh intercity routes</p><p class="muted">${icon('pin', 14)} Dhaka, Bangladesh</p></div>
</div><div class="footer-bar"><span>© 2026 Bangla Enterprise Transport. All rights reserved.</span><a href="#top">Back to top ${icon('up', 14)}</a></div></footer>`

export const publicShell = (page, content) => {
  const t = state.toast
  state.toast = null
  return `${publicHeader(page)}<div class="public-main">${t ? `<div class="toast ${t.k}" role="status" aria-live="polite">${icon(t.k === 'e' ? 'alert' : 'check', 17)} ${esc(t.t)}</div>` : ''}${content}</div>${publicFooter()}${modal()}`
}
