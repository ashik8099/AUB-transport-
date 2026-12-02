import './styles/main.css'
import { state, len, ymd, say, live, bn, rn } from './state.js'
import { store } from './store.js'
import { toggleLang, applyLang, T } from './i18n.js'
import { authView, portalShell, publicShell } from './ui/layout.js'
import { adminViews } from './ui/admin.js'
import { studentViews } from './ui/student.js'
import { publicView } from './ui/public.js'
import { head, skeleton } from './ui/components.js'

const el = document.getElementById('app')
const P = document.body.dataset
const page = P.page || 'index'
const rolePage = P.role
const viewPage = P.view
const query = new URLSearchParams(location.search)
const emailOk = v => /^\S+@\S+\.\S+$/.test(String(v))
const phoneOk = v => !v || /^[0-9+()\- ]{7,20}$/.test(String(v))
let toastTimer
const go = url => { state.navigating = true; location.href = url }
const guard = (cond, msg, kind = 'e') => { if (cond) return true; say(msg, kind); return false }
const showSkeleton = () => { el.innerHTML = skeleton(rolePage ? 'portal' : (page === 'login' || page === 'register' ? 'auth' : 'public')) }
const toggleNav = () => {
  document.querySelectorAll('.portal-shell, .site-header').forEach(n => n.classList.toggle('nav-open'))
}

async function refresh() { state.db = await store.loadAll() }

function filterRows(target) {
  const input = [...el.querySelectorAll('[data-a="filter"]')].find(x => x.dataset.target === target)
  const table = [...el.querySelectorAll('table[data-table]')].find(x => x.dataset.table === target)
  if (!input || !table) return
  const q = input.value.trim().toLowerCase()
  const rows = [...table.querySelectorAll('tbody tr')].filter(row => !row.hasAttribute('data-filter-empty') && !row.querySelector('.empty-cell'))
  let matches = 0
  rows.forEach(row => {
    const searchable = row.cloneNode(true)
    searchable.querySelectorAll('button').forEach(button => button.remove())
    searchable.querySelectorAll('select').forEach(select => select.replaceWith(document.createTextNode(select.value)))
    row.hidden = !searchable.textContent.toLowerCase().includes(q)
    if (!row.hidden) matches++
  })
  const empty = table.querySelector('[data-filter-empty]')
  if (empty) empty.hidden = !q || !rows.length || matches > 0
}

function armToastDismiss() {
  clearTimeout(toastTimer)
  const toast = el.querySelector('.toast')
  if (!toast) return
  toastTimer = setTimeout(() => {
    if (!toast.isConnected) return
    toast.classList.add('toast-leaving')
    setTimeout(() => toast.remove(), 220)
  }, 5000)
}

function focusModal() {
  if (!state.pick) return
  const m = el.querySelector('.modal-card')
  if (m) { const f = m.querySelector('.seat:not(:disabled)') || m.querySelector('button'); if (f) f.focus() }
}

async function render() {
  await refresh()
  if (rolePage) {
    const views = state.me.role === 'admin' ? adminViews : studentViews
    const body = (views[state.view] || (() => head('Page not found', 'This view does not exist.')))()
    el.innerHTML = portalShell(state.view, body)
  } else if (page === 'login' || page === 'register') {
    el.innerHTML = authView()
  } else {
    el.innerHTML = publicShell(page, publicView(page, query))
  }
  applyLang()
  focusModal()
  armToastDismiss()
}

async function boot() {
  showSkeleton()
  state.me = await store.session()
  if (rolePage) {
    if (!state.me || state.me.role !== rolePage) { location.replace('/login.html?role=' + rolePage); return }
    state.view = viewPage
    await render()
    return
  }
  if (page === 'login' || page === 'register') {
    state.reg = page === 'register'
    if (query.get('role') === 'admin') state.role = 'admin'
    if (query.get('registered')) say('Registration successful. Please sign in.')
    if (query.get('confirm')) say('Account created. Please check your email to confirm it, then sign in.')
    if (state.me) { location.replace(state.me.role === 'admin' ? '/admin/index.html' : '/user/schedules.html'); return }
    await render()
    return
  }
  await render()
}

async function action(a, id) {
  if (a === 'role') { state.role = id; state.reg = false; return }
  if (a === 'lang') { toggleLang(); return }
  if (a === 'logout') { await store.logout(); state.me = null; go('/login.html'); return }
  if (a === 'closepick') { state.pick = null; return }
  if (a === 'book') {
    const s = state.db.schedules.find(x => String(x.id) === String(id))
    if (!guard(s && live(s) && Number(s.avail) > 0, 'This trip is no longer available.', 'w')) return
    if (!guard(!state.db.bookings.some(b => String(b.uid) === String(state.me.id) && String(b.sch) === String(id) && b.status !== 'Cancelled'), 'You already have an active booking for this trip.', 'w')) return
    state.pick = { sch: s.id, seat: null }
    return
  }
  if (a === 'seat') { if (state.pick) state.pick.seat = Number(id); return }
  if (a === 'markpaid') {
    const b = state.db.bookings.find(x => String(x.id) === String(id))
    if (!guard(b && b.status !== 'Cancelled', 'Cancelled bookings cannot be marked as paid.', 'w')) return
    const r = await store.update('bookings', id, { paid: true })
    if (!guard(r.ok, r.error || 'Could not mark this booking as paid.')) return
    say('Marked as paid.')
    return
  }
  if (a === 'togbus') {
    const b = state.db.buses.find(x => String(x.id) === String(id))
    if (!guard(b, 'Bus not found.')) return
    const next = b.status === 'Active' ? 'Inactive' : 'Active'
    const r = await store.update('buses', id, { status: next })
    if (!guard(r.ok, r.error || 'Could not update this bus.')) return
    say(next === 'Active' ? 'Bus activated.' : 'Bus deactivated.')
    return
  }
  if (a === 'delbus') {
    if (!confirm(T('Delete this bus? Its schedules and booking history will also be deleted.'))) return
    const r = await store.remove('buses', id)
    if (!guard(r.ok, r.error || 'Could not delete this bus.')) return
    say('Bus deleted.'); return
  }
  if (a === 'delroute') {
    if (!confirm(T('Delete this route? Its schedules and booking history will also be deleted.'))) return
    const r = await store.remove('routes', id)
    if (!guard(r.ok, r.error || 'Could not delete this route.')) return
    say('Route deleted.'); return
  }
  if (a === 'cansched') {
    if (!confirm(T('Cancel this schedule and its active bookings?'))) return
    const r = await store.update('schedules', id, { status: 'Cancelled' })
    if (!guard(r.ok, r.error || 'Could not cancel this schedule.')) return
    const rb = await store.cancelScheduleBookings(id)
    if (!guard(rb.ok, rb.error || 'Schedule cancelled, but its bookings could not be updated.')) return
    say('Schedule cancelled with its bookings.')
    return
  }
  if (a === 'delnotice') {
    if (!confirm(T('Delete this notice?'))) return
    const r = await store.remove('notices', id)
    if (!guard(r.ok, r.error || 'Could not delete this notice.')) return
    say('Notice deleted.')
    return
  }
  if (a === 'delfb') {
    if (!confirm(T('Delete this feedback?'))) return
    const r = await store.remove('feedback', id)
    if (!guard(r.ok, r.error || 'Could not delete this feedback.')) return
    say('Feedback deleted.')
    return
  }
  if (a === 'canbook') {
    const b = state.db.bookings.find(x => String(x.id) === String(id) && String(x.uid) === String(state.me.id) && x.status === 'Pending')
    if (!guard(b, 'Cannot cancel this booking.', 'w')) return
    const s = state.db.schedules.find(x => String(x.sch) === String(b.sch))
    const r = await store.update('bookings', id, { status: 'Cancelled' })
    if (!guard(r.ok, r.error || 'Could not cancel this booking.')) return
    if (s && s.status === 'Scheduled' && store.mode === 'demo') await store.adjustSeats(b.sch, 1)
    say('Booking cancelled.')
  }
}

async function changeStatus(id, ns) {
  const b = state.db.bookings.find(x => String(x.id) === String(id))
  if (!guard(b && ['Pending', 'Approved', 'Cancelled'].includes(ns), 'Invalid booking status.')) return
  const s = state.db.schedules.find(x => String(x.id) === String(b.sch))
  const old = b.status
  let delta = 0
  if (old !== 'Cancelled' && ns === 'Cancelled') {
    delta = 1
  } else if (old === 'Cancelled' && ns !== 'Cancelled') {
    if (!guard(s && s.status === 'Scheduled' && Number(s.avail) > 0, 'Schedule is unavailable or full.', 'w')) return
    if (!guard(!state.db.bookings.some(x => String(x.id) !== String(id) && String(x.uid) === String(b.uid) && String(x.sch) === String(b.sch) && x.status !== 'Cancelled'), 'This user already has an active booking on that trip.', 'w')) return
    if (!guard(!b.seat || !state.db.bookings.some(x => String(x.id) !== String(id) && String(x.sch) === String(b.sch) && Number(x.seat) === Number(b.seat) && x.status !== 'Cancelled'), 'That seat has since been taken.', 'w')) return
    delta = -1
  }
  const r = await store.update('bookings', id, { status: ns })
  if (!guard(r.ok, r.error || 'Could not update this booking.')) return
  if (delta && store.mode === 'demo') await store.adjustSeats(b.sch, delta)
  say('Booking updated.')
}

async function form(f, d) {
  if (f === 'login') {
    if (!guard(state.fails < 5, 'Too many attempts. Reload the page to retry.')) return
    const r = await store.login(d.email, d.pw, state.role)
    if (!guard(r.ok, r.error)) { state.fails++; return }
    state.fails = 0
    state.me = r.user
    go(state.role === 'admin' ? '/admin/index.html' : '/user/schedules.html')
    return
  }
  if (f === 'register') {
    const name = d.name.trim(), sid = d.sid.trim().toUpperCase(), phone = d.phone.trim(), email = d.email.trim().toLowerCase()
    if (!guard(len(name) >= 2 && len(name) <= 100 && emailOk(email) && d.pw.length >= 8 && d.pw.length <= 100 && sid && sid.length <= 40, 'Please enter valid registration details.')) return
    if (!guard(phoneOk(phone), 'Please enter a valid phone number.')) return
    const r = await store.register({ name, sid, phone, email, pw: d.pw })
    if (!guard(r.ok, r.error)) return
    if (r.needsConfirm) { go('/login.html?confirm=1'); return }
    go('/login.html?registered=1')
    return
  }
  if (f === 'bus') {
    const number = d.number.trim().toUpperCase(), cap = Number(d.cap)
    if (!guard(len(d.name.trim()) >= 2 && number.length >= 3 && cap >= 1 && cap <= 100 && !state.db.buses.some(b => b.number === number), 'Invalid bus details or duplicate registration number.')) return
    const r = await store.add('buses', { name: d.name.trim(), number, cap, status: 'Active' })
    if (!guard(r.ok, r.error || 'Could not add this bus.')) return
    say('Bus added.'); return
  }
  if (f === 'route') {
    const fare = Number(d.fare)
    if (!guard(len(d.name.trim()) >= 2 && d.start.trim() && d.end.trim() && d.start.trim().toLowerCase() !== d.end.trim().toLowerCase() && Number.isFinite(fare) && fare >= 0 && fare <= 10000, 'Please provide valid route details.')) return
    const r = await store.add('routes', { name: d.name.trim(), start: d.start.trim(), end: d.end.trim(), stops: d.stops.trim(), fare })
    if (!guard(r.ok, r.error || 'Could not add this route.')) return
    say('Route added.'); return
  }
  if (f === 'sched') {
    const bus = state.db.buses.find(b => String(b.id) === String(d.bus))
    const route = state.db.routes.find(r => String(r.id) === String(d.route))
    const seats = Number(d.avail), when = new Date(d.date + 'T' + d.time)
    if (!guard(bus && bus.status === 'Active' && route && Number.isInteger(seats) && seats >= 1 && seats <= Number(bus.cap), 'Seats must be between 1 and the bus capacity.')) return
    if (!guard(/^\d{4}-\d{2}-\d{2}$/.test(d.date) && /^\d{2}:\d{2}$/.test(d.time) && !Number.isNaN(when.getTime()) && when > new Date(), 'Pick a date and time in the future.')) return
    const r = await store.add('schedules', { bus: Number(d.bus), route: Number(d.route), date: d.date, time: d.time, avail: seats, status: 'Scheduled' })
    if (!guard(r.ok, r.error || 'Could not create this schedule.')) return
    say('Schedule created.'); return
  }
  if (f === 'notice') {
    if (!guard(len(d.title.trim()) >= 3 && len(d.body.trim()) >= 5, 'Title needs 3+ and details 5+ characters.')) return
    const r = await store.add('notices', { title: d.title.trim(), body: d.body.trim(), date: ymd(new Date()) })
    if (!guard(r.ok, r.error || 'Could not publish this notice.')) return
    say('Notice published.'); return
  }
  if (f === 'confirm') {
    if (!guard(state.pick && state.me && state.me.role === 'student', 'Please sign in again before booking.')) return
    const s = state.db.schedules.find(x => String(x.id) === String(state.pick.sch))
    const seat = Number(state.pick.seat)
    if (!guard(seat && s && live(s) && Number(s.avail) > 0 && !state.db.bookings.some(b => String(b.sch) === String(s.id) && Number(b.seat) === seat && b.status !== 'Cancelled'), 'That seat or trip is no longer available.', 'w')) { state.pick = null; return }
    if (!guard(!state.db.bookings.some(b => String(b.uid) === String(state.me.id) && String(b.sch) === String(s.id) && b.status !== 'Cancelled'), 'You already have an active booking for this trip.', 'w')) { state.pick = null; return }
    const r = state.db.routes.find(x => String(x.id) === String(s.route)) || { fare: 0 }
    const cash = d.pay === 'cash'
    if (!guard(['cash', 'bkash', 'nagad'].includes(d.pay), 'Choose a valid payment method.')) return
    if (!guard(cash || d.trx.trim().length >= 6, 'Enter the transaction ID (6+ characters).')) return
    const res = await store.add('bookings', {
      uid: state.me.id, student: state.me.name, sid: state.me.sid, sch: s.id, bus: bn(s.bus), route: rn(s.route),
      date: s.date, time: s.time, seat, fare: Number(r.fare), pay: d.pay, trx: d.trx.trim(), paid: false, status: 'Pending'
    })
    if (!guard(res.ok, res.error || 'Could not create this booking.')) return
    if (store.mode === 'demo') await store.adjustSeats(s.id, -1)
    state.pick = null
    say(`Seat ${seat} requested. ${cash ? 'Pay on board.' : 'Payment recorded.'} Wait for admin approval.`)
    return
  }
  if (f === 'feedback') {
    if (!guard(len(d.name.trim()) >= 2 && len(d.text.trim()) >= 5, 'Please enter your name and a short comment.')) return
    const r = await store.add('feedback', { name: d.name.trim(), rating: Math.min(5, Math.max(1, Number(d.rating) || 5)), text: d.text.trim() })
    if (!guard(r.ok, r.error || 'Could not send your feedback.')) return
    say('Thank you for your feedback!'); return
  }
  if (f === 'contact') {
    const name = d.name.trim(), email = d.email.trim().toLowerCase(), body = d.body.trim()
    if (!guard(len(name) >= 2 && emailOk(email) && len(body) >= 5, 'Please enter your name, a valid email and a short message.')) return
    const r = await store.add('messages', { name, email, body })
    if (!guard(r.ok, r.error || 'Could not send your message.')) return
    say('Message sent. We will get back to you soon.'); return
  }
  if (f === 'prof') {
    const phone = d.phone.trim()
    if (!guard(len(d.name.trim()) >= 2 && phoneOk(phone), 'Please enter a valid name and phone.')) return
    const r = await store.update('users', state.me.id, { name: d.name.trim(), phone })
    if (!guard(r.ok, r.error || 'Could not update your profile.')) return
    state.me.name = d.name.trim(); state.me.phone = phone
    say('Profile updated.'); return
  }
  if (f === 'search') {
    let route = d.route || ''
    if (!route && (d.from || d.to)) {
      const r = state.db.routes.find(x => (!d.from || x.start === d.from) && (!d.to || x.end === d.to))
      if (r) route = r.id
    }
    const q = new URLSearchParams()
    if (route) q.set('route', route)
    if (d.from) q.set('from', d.from)
    if (d.to) q.set('to', d.to)
    if (d.date) q.set('date', d.date)
    go('/schedules.html?' + q.toString())
  }
}

el.addEventListener('click', async e => {
  if (e.target.classList && e.target.classList.contains('mod')) { state.pick = null; await render(); return }
  const t = e.target.closest('[data-a]')
  if (!t || t.tagName === 'SELECT') return
  if (t.dataset.a === 'filter') return
  if (t.dataset.a === 'tognav') { toggleNav(); return }
  if (t.dataset.a === 'swap') {
    const form = t.closest('form')
    const a = form && form.querySelector('[name=from]')
    const b = form && form.querySelector('[name=to]')
    if (a && b) { const v = a.value; a.value = b.value; b.value = v }
    return
  }
  if (t.dataset.a === 'reveal') {
    const input = t.parentElement.querySelector('input')
    if (input) input.type = input.type === 'password' ? 'text' : 'password'
    return
  }
  if (t.dataset.a === 'clearfilter') {
    const input = [...el.querySelectorAll('[data-a="filter"]')].find(x => x.dataset.target === t.dataset.target)
    if (input) input.value = ''
    filterRows(t.dataset.target)
    return
  }
  if (t.dataset.a === 'applyfilter') {
    filterRows(t.dataset.target)
    return
  }
  await action(t.dataset.a, t.dataset.id)
  if (state.navigating) return
  await render()
})

el.addEventListener('input', e => {
  const t = e.target
  if (!t.dataset || t.dataset.a !== 'filter') return
  filterRows(t.dataset.target)
})

el.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset || e.target.dataset.a !== 'filter') return
  e.preventDefault()
  filterRows(e.target.dataset.target)
})

el.addEventListener('change', async e => {
  const t = e.target
  if (t.dataset && t.dataset.a === 'status') { await changeStatus(t.dataset.id, t.value); await render() }
})

el.addEventListener('submit', async e => {
  e.preventDefault()
  const f = e.target.dataset.f
  const d = Object.fromEntries(new FormData(e.target))
  await form(f, d)
  if (state.navigating) return
  await render()
})

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.pick) { state.pick = null; render() }
})

boot()
