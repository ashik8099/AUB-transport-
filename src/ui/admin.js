import { state, esc, bn, rn, live, ymd } from '../state.js'
import { store } from '../store.js'
import { badge, table, head, del, noticeList, routeMap, bookingChart, statusChart, filterBar } from './components.js'
import { icon } from './icons.js'

const stat = (label, value, ic) => `<div class="stat"><span class="stat-icon">${icon(ic, 20)}</span><span class="muted">${label}</span><b>${value}</b></div>`

export const adminViews = {
  home() {
    const b = state.db.bookings
    const revenue = b.filter(x => x.paid && x.status !== 'Cancelled').reduce((a, x) => a + Number(x.fare || 0), 0)
    return head('Overview', 'Manage your transport operations.') +
      `<div class="stat-grid">${stat('Buses', state.db.buses.length, 'bus')}${stat('Routes', state.db.routes.length, 'route')}${stat('Live trips', state.db.schedules.filter(live).length, 'clock')}${stat('Bookings', b.length, 'ticket')}${stat('Revenue', '৳' + revenue, 'card')}</div>
      <div class="chart-grid">${bookingChart()}${statusChart()}</div>
      <div class="panel"><div class="panel-head"><h3>Recent booking activity</h3><span class="muted">Latest ${Math.min(6, b.length)} requests</span></div>
      ${table(['Passenger', 'Trip', 'Status'], b.slice(-6).reverse().map(x => `<tr><td>${esc(x.student)}</td><td>${esc(x.date)} ${esc(x.time)}</td><td>${badge(x.status)}</td></tr>`).join(''), 'No bookings yet.')}</div>
      <div class="info-strip"><span class="mode-dot ${store.mode}"></span>${store.mode === 'demo' ? 'Demo mode — changes are stored in this browser only.' : 'Live mode — changes are saved to Supabase.'}</div>`
  },
  buses() {
    return head('Buses', 'Add and maintain the fleet.') +
      `<div class="panel"><div class="panel-head"><h3>Add a bus</h3></div><form class="form-grid" data-f="bus"><div><label>Name</label><input name="name" required maxlength="80" placeholder="Executive Coach"></div><div><label>Registration no.</label><input name="number" required maxlength="30" placeholder="DHAKA-METRO-CHA-1234"></div><div><label>Capacity</label><input name="cap" type="number" min="1" max="100" required></div><div class="form-action"><button class="btn" type="submit">Add</button></div></form></div>
      <div class="panel"><div class="panel-head"><h3>Fleet</h3></div>${filterBar('buses', 'Search buses...')}${table(['Bus', 'Registration', 'Seats', 'Status', 'Actions'], state.db.buses.map(b => `<tr><td><b>${esc(b.name)}</b></td><td>${esc(b.number)}</td><td>${esc(b.cap)}</td><td>${badge(b.status)}</td><td class="row-actions"><button class="btn btn-sm" data-a="togbus" data-id="${b.id}">${b.status === 'Active' ? 'Deactivate' : 'Activate'}</button>${del('delbus', b.id)}</td></tr>`).join(''), 'Nothing here yet.', 'buses')}</div>`
  },
  routes() {
    return head('Routes', 'Create and manage intercity routes.') +
      `<div class="panel"><div class="panel-head"><h3>Create route</h3></div><form class="form-grid" data-f="route"><div><label>Name</label><input name="name" required maxlength="100"></div><div><label>From</label><input name="start" required maxlength="100"></div><div><label>To</label><input name="end" required maxlength="100"></div><div><label>Fare (৳)</label><input name="fare" type="number" min="0" max="10000" required></div><div class="span-all"><label>Stops (comma separated)</label><input name="stops" maxlength="500"></div><div class="form-action"><button class="btn" type="submit">Add</button></div></form></div>
      <div class="panel"><div class="panel-head"><h3>Route list</h3></div>${filterBar('routes', 'Search routes...')}${table(['Name', 'Journey', 'Stops', 'Fare', 'Action'], state.db.routes.map(r => `<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.start)} → ${esc(r.end)}</td><td>${esc(r.stops)}</td><td>৳${esc(r.fare)}</td><td>${del('delroute', r.id)}</td></tr>`).join(''), 'No routes.', 'routes')}</div>
      <section class="section"><h3>Route map</h3><div class="grid cards">${state.db.routes.map(routeMap).join('')}</div></section>`
  },
  sched() {
    const ab = state.db.buses.filter(b => b.status === 'Active')
    return head('Schedules', 'Create trips and manage availability.') +
      `<div class="panel"><div class="panel-head"><h3>Create schedule</h3></div>${!ab.length || !state.db.routes.length
        ? '<p class="muted">Add an active bus and a route first.</p>'
        : `<form class="form-grid" data-f="sched"><div><label>Bus</label><select name="bus">${ab.map(b => `<option value="${b.id}">${esc(b.name)} (${b.cap})</option>`).join('')}</select></div><div><label>Route</label><select name="route">${state.db.routes.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></div><div><label>Date</label><input name="date" type="date" required min="${ymd(new Date())}" value="${ymd(new Date())}"></div><div><label>Time</label><input name="time" type="time" required></div><div><label>Seats</label><input name="avail" type="number" min="1" max="100" required></div><div class="form-action"><button class="btn" type="submit">Add</button></div></form>`}</div>
      <div class="panel"><div class="panel-head"><h3>All schedules</h3></div>${filterBar('schedules', 'Search schedules...')}${table(['Bus', 'Route', 'When', 'Seats left', 'Status', 'Action'], state.db.schedules.map(s => `<tr><td>${esc(bn(s.bus))}</td><td>${esc(rn(s.route))}</td><td>${esc(s.date)} · ${esc(s.time)}</td><td>${esc(s.avail)}</td><td>${badge(s.status)}</td><td>${s.status === 'Scheduled' ? del('cansched', s.id, 'Cancel') : '—'}</td></tr>`).join(''), 'Nothing here yet.', 'schedules')}</div>`
  },
  book() {
    return head('Bookings', 'Review requests and manage seat reservations.') +
      `<div class="panel"><div class="panel-head"><h3>All requests</h3><span class="muted">${state.db.bookings.length} total</span></div>${filterBar('bookings', 'Search by passenger, route or status...')}${table(['Passenger', 'ID', 'Trip', 'When', 'Seat', 'Payment', 'Status', 'Change'], state.db.bookings.map(x => `<tr><td><b>${esc(x.student)}</b></td><td>${esc(x.sid)}</td><td>${esc(x.bus)}<br><small class="muted">${esc(x.route)}</small></td><td>${esc(x.date)} ${esc(x.time)}</td><td>${x.seat || '–'}</td><td>${x.pay ? `${esc(x.pay)} ৳${esc(x.fare)}${x.paid ? ' <span class="paid">✔ paid</span>' : ' <span class="muted">· due</span>'}${x.paid ? '' : ` <button class="btn btn-sm" data-a="markpaid" data-id="${x.id}">Mark paid</button>`}` : '–'}</td><td>${badge(x.status)}</td><td><select class="input-sm" data-a="status" data-id="${x.id}">${['Pending', 'Approved', 'Cancelled'].map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join(''), 'No bookings yet.', 'bookings')}</div>`
  },
  stu() {
    return head('Passengers', 'Registered passenger accounts.') +
      `<div class="panel"><div class="panel-head"><h3>Registered passengers</h3></div>${filterBar('users', 'Search passengers...')}${table(['Name', 'Passenger ID', 'Email', 'Phone'], state.db.users.filter(u => u.role === 'student').map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.sid)}</td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td></tr>`).join(''), 'No registered passengers.', 'users')}</div>`
  },
  msgs() {
    return head('Messages', 'Messages from the contact form.') +
      `<div class="panel"><div class="panel-head"><h3>Inbox</h3></div>${state.db.messages && state.db.messages.length
        ? [...state.db.messages].reverse().map(m => `<article class="message-item"><b>${esc(m.name)}</b><span class="muted">${esc(m.email)} · ${esc(m.date)}</span><p>${esc(m.body)}</p></article>`).join('')
        : '<p class="muted">No messages yet.</p>'}</div>
      <div class="panel"><div class="panel-head"><h3>Customer feedback</h3></div>${(state.db.feedback || []).map(f => `<article class="feedback-admin-row"><div class="stars-on" aria-label="${esc(f.rating)} out of 5 stars">${'★'.repeat(f.rating)}</div><b class="feedback-author">${esc(f.name)}</b>${del('delfb', f.id)}<p class="feedback-copy">${esc(f.text)}</p></article>`).join('') || '<p class="muted">No feedback yet.</p>'}</div>`
  },
  notice() {
    return head('Notices', 'Publish travel announcements for passengers.') +
      `<div class="panel"><div class="panel-head"><h3>Publish notice</h3></div><form class="notice-form" data-f="notice"><label>Title</label><input name="title" required maxlength="150"><label>Details</label><textarea name="body" required maxlength="3000" placeholder="Notice details"></textarea><button class="btn" type="submit">Publish</button></form></div>${noticeList(true)}`
  }
}
