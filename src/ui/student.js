import { state, esc, live } from '../state.js'
import { head, table, badge, del, noticeList, routeMap } from './components.js'
import { icon } from './icons.js'

export const studentViews = {
  sched() {
    const trips = state.db.schedules.filter(live)
    return head('Bus schedules', 'Find a trip and request a seat.') +
      `<div class="panel">${table(['Bus', 'Route', 'When', 'Seats left', 'Fare', ''], trips.map(s => {
        const r = state.db.routes.find(x => String(x.id) === String(s.route))
        return `<tr><td><b>${esc((state.db.buses.find(b => String(b.id) === String(s.bus)) || {}).name || '—')}</b></td><td>${esc((state.db.routes.find(x => String(x.id) === String(s.route)) || {}).name || '—')}</td><td>${esc(s.date)} · ${esc(s.time)}</td><td><span class="seat-count ${Number(s.avail) < 5 ? 'low' : ''}">${esc(s.avail)}</span></td><td>৳${r ? esc(r.fare) : '–'}</td><td><button class="btn btn-sm" data-a="book" data-id="${s.id}" ${Number(s.avail) < 1 ? 'disabled' : ''}>Request seat</button></td></tr>`
      }).join(''), 'No upcoming trips right now.')}</div>`
  },
  mine() {
    const mine = state.db.bookings.filter(x => String(x.uid) === String(state.me.id))
    const chips = [['Pending', 'clock'], ['Approved', 'check'], ['Cancelled', 'close']].map(([s, ic]) => `<div class="status-chip">${icon(ic, 17)}<span>${s}</span><b>${mine.filter(x => x.status === s).length}</b></div>`).join('')
    return head('My bookings', 'Your seat requests and history.') +
      `<div class="status-strip">${chips}</div><div class="panel">${table(['Bus', 'Route', 'Journey', 'Seat', 'Payment', 'Status', 'Action'], mine.map(x => `<tr><td><b>${esc(x.bus)}</b></td><td>${esc(x.route)}</td><td>${esc(x.date)} · ${esc(x.time)}</td><td>${x.seat || '–'}</td><td>${x.pay ? `${esc(x.pay)}${x.paid ? ' <span class="paid">✔</span>' : ' <span class="muted">· due</span>'}` : '–'}</td><td>${badge(x.status)}</td><td>${x.status === 'Pending' ? del('canbook', x.id, 'Cancel') : '—'}</td></tr>`).join(''), 'You have not made any bookings yet.')}</div>`
  },
  routes() {
    return head('Routes', 'Stops and fares for every route.') +
      `<div class="grid cards">${state.db.routes.map(routeMap).join('') || '<p class="muted">No routes.</p>'}</div>`
  },
  notice() {
    return head('Notices', 'Latest transport announcements.') + noticeList(false)
  },
  prof() {
    return head('My profile', 'Update your contact details.') +
      `<div class="panel profile-panel"><form data-f="prof" class="profile-form"><div class="avatar">${esc(String(state.me.name || '?').slice(0, 1).toUpperCase())}</div><h3>${esc(state.me.name)}</h3><p class="muted">${esc(state.me.role === 'admin' ? 'Administrator' : 'Student')}</p>
      <label>Full name</label><input name="name" required maxlength="100" value="${esc(state.me.name)}">
      <label>Email</label><input value="${esc(state.me.email)}" disabled>
      <label>User ID</label><input value="${esc(state.me.sid)}" disabled>
      <label>Phone</label><input name="phone" maxlength="20" value="${esc(state.me.phone)}">
      <button class="btn" type="submit">Save changes</button></form></div>`
  }
}
