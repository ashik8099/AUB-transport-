import { state, esc, upcoming } from '../state.js'
import { head, table, noticeList, routeMap, steps, faq, feedbackSec } from './components.js'
import { icon } from './icons.js'

const HERO_IMAGE = '/8d0beb5c-28f9-4be9-b348-89b1d618e000-removebg-preview.png'
const LOGO = '/images%20(2).png'

const HOW = [
  ['calendar', 'Check Schedule', 'View available routes and departure times.'],
  ['seat', 'Reserve Seat', 'Choose your trip and book a seat.'],
  ['card', 'Payment Record', 'Get a payment record (academic demo).'],
  ['bus', 'Ride', 'Board the bus with your confirmed booking.']
]

const FALLBACK_NOTICES = [
  { title: 'Schedule Update: Route 3', date: 'Dec 1, 2026', tag: 'Important' },
  { title: 'New Weekend Shuttle Service', date: 'Nov 28, 2026', tag: '' },
  { title: 'Seat Reservation Guidelines', date: 'Nov 25, 2026', tag: '' }
]

const points = key => [...new Set(state.db.routes.map(r => r[key]).filter(Boolean))]

export const searchBox = () => `<form class="search-card" data-f="search">
  <h3>Find a Trip</h3>
  <div class="field"><label>From</label><div class="select-wrap">${icon('pin', 17)}<select name="from"><option value="">Select location</option>${points('start').map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select></div></div>
  <button type="button" class="swap-btn" data-a="swap" aria-label="Swap locations">${icon('swap', 18)}</button>
  <div class="field"><label>To</label><div class="select-wrap">${icon('pin', 17)}<select name="to"><option value="">Select location</option>${points('end').map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select></div></div>
  <div class="field"><label>Date</label><div class="select-wrap">${icon('calendar', 17)}<input name="date" type="date"></div></div>
  <button class="btn search-submit" type="submit">${icon('search', 17)} Search Trips</button>
</form>`

const pubSched = (list, empty = 'No upcoming trips.') => `<div class="panel"><div class="panel-head"><h3>Upcoming trips</h3></div>${table(['Bus', 'Route', 'When', 'Seats left'], list.map(s => `<tr><td><b>${esc((state.db.buses.find(b => String(b.id) === String(s.bus)) || {}).name || '—')}</b></td><td>${esc((state.db.routes.find(r => String(r.id) === String(s.route)) || {}).name || '—')}</td><td>${esc(s.date)} · ${esc(s.time)}</td><td>${esc(s.avail)}</td></tr>`).join(''), empty)}</div>`

export function publicView(p, query = new URLSearchParams()) {
  const up = upcoming()
  if (p === 'index') {
    const students = state.db.studentCount || state.db.users.filter(u => u.role === 'student').length
    const stats = [
      ['calendar', up.length, 'Upcoming Trips'],
      ['route', state.db.routes.length, 'Active Routes'],
      ['users', students.toLocaleString(), 'Registered Students'],
      ['bus', state.db.buses.length, 'University Buses']
    ]
    const notices = state.db.notices.length
      ? [...state.db.notices].slice(-3).reverse().map(n => ({ title: n.title, date: n.date, tag: '' }))
      : FALLBACK_NOTICES
    return `<section class="hero home-hero">
      <div class="hero-copy"><span class="pill-label">${icon('spark', 14)} University Transport Portal</span>
        <h1>Book, Ride, &amp; Manage<br>Your <span class="gold">Campus Travel</span></h1>
        <p class="hero-lead">A complete transport portal for AUB students. Check trip schedules, reserve your seat, and keep track of your payment record — all in one place.</p>
        <div class="hero-actions"><a class="btn btn-accent" href="/register.html">Reserve a Seat ${icon('arrow', 17)}</a><a class="btn btn-outline-light" href="/schedules.html">${icon('calendar', 16)} View Schedules</a></div>
      </div>
      <div class="hero-glyph hero-art"><img src="${HERO_IMAGE}" alt="AUB Transport bus"></div>
    </section>
    ${searchBox()}
    <div class="stat-grid">${stats.slice(0, 4).map(([ic, v, l]) => `<div class="stat"><span class="stat-icon">${icon(ic, 22)}</span><span><b>${v}</b><span class="muted">${l}</span></span></div>`).join('')}</div>
    <div class="overview-grid">
      <div class="overview-card"><h2>How It Works</h2><div class="how-grid">${HOW.map(([ic, title, desc], i) => `<article class="how-step"><span class="feature-icon">${icon(ic, 26)}</span><b>${title}</b><span class="muted">${desc}</span></article>${i < HOW.length - 1 ? '<span class="arrow-col">→</span>' : ''}`).join('')}</div></div>
      <div class="notice-list-card announce-card"><div class="notice-list-head"><h2>Latest Notices</h2><a class="text-link" href="/notices.html">View All →</a></div>
        ${notices.map((n, i) => `<div class="notice-row"><span class="notice-ico">${icon(i === 0 ? 'pin' : 'bus', 17)}</span><span><b>${esc(n.title)}</b><small>${esc(n.date)}</small></span>${n.tag ? `<span class="tag important">${esc(n.tag)}</span>` : ''}${icon('chevron', 15, 'chev')}</div>`).join('')}
      </div>
    </div>
    <section class="section">${pubSched(up.slice(0, 4))}</section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">ANNOUNCEMENTS</span><h2>Latest notices</h2></div></div>${noticeList(false)}</section>
    ${feedbackSec()}
    <section class="section"><div class="section-head"><div><span class="eyebrow">FAQ</span><h2>Frequently asked questions</h2></div></div>${faq()}</section>
    <section class="section contact-section" id="contact"><div class="section-head"><div><span class="eyebrow">GET IN TOUCH</span><h2>Contact us</h2></div></div><div class="grid cards contact-grid"><div class="card"><b>Transport Office</b><p class="muted">Main campus, transport counter</p><p class="muted">Office hours: Saturday to Thursday, 8:00 AM – 5:00 PM</p></div><form class="card contact-form" data-f="contact"><div class="form-grid"><div><label>Your name</label><input name="name" required maxlength="100"></div><div><label>Your email</label><input name="email" type="email" required maxlength="190"></div></div><label>Message</label><textarea name="body" required minlength="5" maxlength="1000" placeholder="Message"></textarea><button class="btn" type="submit">Send message</button></form></div></section>`
  }
  if (p === 'schedules') {
    let list = up
    if (query.get('route')) list = list.filter(s => String(s.route) === query.get('route'))
    if (query.get('from') || query.get('to')) {
      list = list.filter(s => {
        const r = state.db.routes.find(x => String(x.id) === String(s.route)) || {}
        return (!query.get('from') || r.start === query.get('from')) && (!query.get('to') || r.end === query.get('to'))
      })
    }
    if (query.get('date')) list = list.filter(s => s.date === query.get('date'))
    const filtered = query.get('from') || query.get('to')
    const empty = filtered ? 'No trips run in that direction. All current trips are inbound to AUB Campus.' : 'No upcoming trips.'
    return head('Bus schedules', 'Upcoming trips. Log in as a user to book a seat.') + searchBox() + pubSched(list, empty)
  }
  if (p === 'routes') return head('Routes', 'Stops and fares for every route.') + `<div class="grid cards">${state.db.routes.map(routeMap).join('') || '<p class="muted">No routes.</p>'}</div>`
  if (p === 'notices') return head('Notices', 'Latest transport announcements.') + noticeList(false)
  return head('About', 'AUB Transport Management System') +
    `<div class="panel about-panel"><span class="eyebrow">ABOUT THE PROJECT</span><h3>About the project</h3><p class="muted">AUB Transport is a web-based portal for university transport. Admins manage buses, routes, schedules and notices, while users book seats and track their requests.</p></div>
    <section class="section"><div class="section-head"><div><span class="eyebrow">HOW IT WORKS</span><h2>How it works</h2></div></div>${steps()}</section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">FAQ</span><h2>Frequently asked questions</h2></div></div>${faq()}</section>`
}
