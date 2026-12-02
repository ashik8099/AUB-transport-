import { state, esc, ymd, bn, rn, tot, takeToast } from '../state.js'
import { icon } from './icons.js'

export const badge = s => `<span class="bd ${esc(s)}"><i></i>${esc(s)}</span>`
export const table = (h, rows, empty = 'Nothing here yet.', id = '') => `<div class="tw"><table${id ? ` data-table="${id}"` : ''}><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${h.length}" class="muted empty-cell">${icon('info', 22)}<span>${empty}</span></td></tr>`}<tr data-filter-empty hidden><td colspan="${h.length}" class="muted empty-cell">${icon('search', 20)}<span>No matching results.</span></td></tr></tbody></table></div>`
export const filterBar = (id, label) => `<div class="filter-bar"><div class="filter-input-wrap"><input data-a="filter" data-target="${id}" placeholder="${label}" aria-label="${label}"><button class="filter-search" type="button" data-a="applyfilter" data-target="${id}" title="Search" aria-label="Search">${icon('search', 16)}</button></div><button class="icon-btn" type="button" data-a="clearfilter" data-target="${id}" title="Clear search" aria-label="Clear search">${icon('close', 14)}</button></div>`
export const head = (t, s) => `<div class="page-head"><div><h2>${t}</h2><p class="muted">${s}</p></div></div>`
export const del = (a, id, label = 'Delete') => `<button class="btn btn-sm btn-danger" data-a="${a}" data-id="${id}">${label}</button>`
export const toastHtml = () => { const t = takeToast(); return t ? `<div class="toast ${t.k}" role="status" aria-live="polite">${esc(t.t)}</div>` : '' }

export const routeMap = r => {
  const start = String(r.start || '')
  const end = String(r.end || '')
  const stops = [...new Set(String(r.stops || '').split(',').map(x => x.trim()).filter(x => x && x.toLowerCase() !== start.toLowerCase() && x.toLowerCase() !== end.toLowerCase()))]
  return `<article class="route-card">
    <div class="route-card-top"><b class="route-name">${esc(r.name)}</b><span class="fare">৳${esc(r.fare)}</span></div>
    <div class="route-journey"><div class="route-point"><small>FROM</small><b>${esc(start)}</b></div><span class="route-arrow">${icon('arrow', 17)}</span><div class="route-point"><small>TO</small><b>${esc(end)}</b></div></div>
    <div class="route-stops"><span class="route-stops-label">Via</span><div class="route-stops-list">${stops.length ? stops.map(p => `<span class="route-stop-chip">${esc(p)}</span>`).join('') : '<span class="muted">Direct route</span>'}</div></div>
  </article>`
}

export const noticeList = adm => `<div class="stack">${state.db.notices.length
  ? [...state.db.notices].reverse().map(n => `<article class="notice-item"><div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small class="muted">${esc(n.date)}</small></div>${adm ? del('delnotice', n.id) : ''}</article>`).join('')
  : '<p class="muted">No notices.</p>'}</div>`

export const modal = () => {
  if (!state.pick) return ''
  const s = state.db.schedules.find(x => String(x.id) === String(state.pick.sch))
  if (!s) return ''
  const n = tot(s)
  const taken = state.db.bookings.filter(b => String(b.sch) === String(s.id) && b.status !== 'Cancelled').map(b => Number(b.seat))
  const r = state.db.routes.find(x => String(x.id) === String(s.route)) || { fare: 0 }
  let g = ''
  for (let i = 1; i <= n; i++) {
    const used = taken.includes(i)
    g += `<button type="button" class="seat ${used ? 'x' : state.pick.seat === i ? 's' : ''}" data-a="seat" data-id="${i}" ${used ? 'disabled' : ''} aria-label="Seat ${i}">${i}</button>`
  }
  return `<div class="mod"><div class="modal-card" role="dialog" aria-modal="true" aria-label="Choose a seat">
    <div class="modal-head"><div><h3>${esc(bn(s.bus))}</h3><p class="muted">${esc(rn(s.route))} · ${esc(s.date)} · ${esc(s.time)}</p></div><button type="button" class="icon-btn" data-a="closepick" aria-label="Close">${icon('close', 16)}</button></div>
    <div class="seat-legend"><span><i class="dot free"></i> Available</span><span><i class="dot picked"></i> Selected</span><span><i class="dot used"></i> Taken</span></div>
    <div class="seats">${g}</div>
    <p class="seat-caption">${state.pick.seat ? `Seat ${state.pick.seat} selected` : 'Choose a seat'}</p>
    <form data-f="confirm" class="modal-form">
      <label>Payment method</label><select name="pay"><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="cash">Cash on board</option></select>
      <label>Transaction ID (bKash/Nagad)</label><input name="trx" maxlength="30" placeholder="Optional for cash">
      <div class="modal-actions"><button class="btn" ${state.pick.seat ? '' : 'disabled'}>Confirm &amp; pay ৳${esc(r.fare)}</button><button type="button" class="btn btn-ghost" data-a="closepick">Close</button></div>
    </form>
  </div></div>`
}

const stars = n => `<span class="stars-on">${'★'.repeat(n)}</span><span class="stars-off">${'★'.repeat(5 - n)}</span>`

export const feedbackSec = () => {
  const f = state.db.feedback || []
  const avg = (f.reduce((a, x) => a + Number(x.rating), 0) / (f.length || 1)).toFixed(1)
  return `<section class="section"><div class="section-head"><div><span class="eyebrow">TESTIMONIALS</span><h2>What our riders say</h2></div><p class="muted"><b class="stars-on">★ ${avg}</b> <span>from ${f.length} reviews</span></p></div>
    <div class="grid cards">${f.slice(-3).reverse().map(x => `<article class="card review"><div>${stars(x.rating)}</div><p>${esc(x.text)}</p><b>${esc(x.name)}</b></article>`).join('')}</div>
    <form class="card feedback-form" data-f="feedback"><h3>Share your feedback</h3><div class="form-grid"><div><label>Your name</label><input name="name" required maxlength="60"></div><div><label>Rating</label><select name="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${n} – ${['', 'Very poor', 'Poor', 'Average', 'Good', 'Excellent'][n]}</option>`).join('')}</select></div></div><textarea name="text" required minlength="5" maxlength="300" placeholder="Your feedback"></textarea><button class="btn">Submit feedback</button></form>
  </section>`
}

export const STEPS = ['Create account', 'Choose a trip and seat', 'Pay online or on board', 'Get approved and travel']
export const FAQ = [
  ['How do I book a seat?', 'Create a passenger account, choose a trip, pick a seat and pay.'],
  ['Can I cancel a booking?', 'Yes, while the request is still Pending.'],
  ['Which payment methods are supported?', 'bKash, Nagad or cash on board.'],
  ['Is the payment real?', 'This is a demo build: payments are recorded, not processed.']
]
export const steps = () => `<div class="grid cards">${STEPS.map((s, i) => `<article class="card step"><span class="step-no">${i + 1}</span><b>${s}</b></article>`).join('')}</div>`
export const faq = () => `<div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p class="muted">${a}</p></details>`).join('')}</div>`

export const bookingChart = () => {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5)
    const k = ymd(d)
    days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), n: state.db.bookings.filter(b => String(b.created || b.date || '').slice(0, 10) === k).length })
  }
  const max = Math.max(1, ...days.map(d => d.n))
  const total = days.reduce((sum, d) => sum + d.n, 0)
  return `<div class="chart"><div class="chart-head"><b>Booking activity</b><span class="chart-summary"><b>${total}</b> bookings · Last 7 days</span></div><div class="chart-bars">${days.map(d => {
    const height = d.n ? Math.max(8, Math.round(d.n / max * 100)) : 0
    return `<div class="chart-col" aria-label="${d.label}: ${d.n} booking${d.n === 1 ? '' : 's'}"><div class="chart-bar-track" style="--bar-height:${height}%"><span class="chart-value">${d.n}</span><div class="chart-bar ${d.n ? '' : 'is-zero'}"></div></div><small>${d.label}</small></div>`
  }).join('')}</div></div>`
}

export const statusChart = () => {
  const b = state.db.bookings
  const colors = { Approved: 'var(--success)', Pending: 'var(--warning)', Cancelled: 'var(--muted)' }
  const parts = ['Approved', 'Pending', 'Cancelled'].map(s => [s, b.filter(x => x.status === s).length])
  const total = b.length || 1
  let at = 0
  const stops = parts.map(([s, n]) => { const from = at / total * 360; at += n; return `${colors[s]} ${from}deg ${at / total * 360}deg` }).join(',')
  return `<div class="chart"><div class="chart-head"><b>Booking status</b><span class="muted">Overview</span></div><div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops})"><div class="donut-hole"><b>${b.length}</b><small>total</small></div></div><div class="legend">${parts.map(([s, n]) => `<div><i style="background:${colors[s]}"></i><span>${s}</span><b>${n}</b></div>`).join('')}</div></div></div>`
}

export const skeleton = kind => {
  if (kind === 'auth') return `<div class="auth-page"><div class="auth-panel"><div class="sk sk-circle"></div><div class="sk sk-line w60"></div><div class="sk sk-line w80"></div><div class="sk sk-block"></div></div></div>`
  const cards = Array.from({ length: 4 }, () => '<div class="sk sk-card"></div>').join('')
  const rows = Array.from({ length: 6 }, () => '<div class="sk sk-row"></div>').join('')
  return `<div class="sk-wrap"><div class="sk sk-hero"></div><div class="sk-grid">${cards}</div><div class="sk-panel">${rows}</div></div>`
}
