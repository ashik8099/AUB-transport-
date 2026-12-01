export const state = {
  db: { users: [], buses: [], routes: [], schedules: [], bookings: [], notices: [], messages: [], feedback: [], studentCount: 0 },
  me: null,
  role: 'student',
  reg: false,
  toast: null,
  fails: 0,
  pick: null,
  view: ''
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const len = s => [...String(s)].length
export const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
export const nid = a => a.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1
export const say = (t, k = '') => { state.toast = { t, k } }
export const takeToast = () => { const t = state.toast; state.toast = null; return t }
export const live = s => s.status === 'Scheduled' && new Date(s.date + 'T' + s.time) > new Date()
export const byWhen = (a, b) => (a.date + ' ' + a.time).localeCompare(b.date + ' ' + b.time)
export const upcoming = () => state.db.schedules.filter(live).sort(byWhen)
export const activeOn = s => state.db.bookings.filter(b => String(b.sch) === String(s.id) && b.status !== 'Cancelled').length
export const tot = s => s ? Number(s.avail) + activeOn(s) : 0
export const bn = id => (state.db.buses.find(b => String(b.id) === String(id)) || { name: 'Unknown bus' }).name
export const rn = id => (state.db.routes.find(r => String(r.id) === String(id)) || { name: 'Unknown route' }).name
