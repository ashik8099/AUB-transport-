import { isLive, sb } from './config.js'

const KEY = 'bangla_enterprise_tms_v2'
const ME = 'bangla_enterprise_me'
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
const ok = v => ({ ok: true, ...v })
const err = m => ({ ok: false, error: m })
const empty = () => ({ users: [], buses: [], routes: [], schedules: [], bookings: [], notices: [], messages: [], feedback: [], studentCount: 0 })
const nextId = a => a.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1

function seed() {
  const day = n => ymd(new Date(Date.now() + n * 864e5))
  const routes = [
    ['Chattogram', 'Cumilla, Feni, Sitakunda', 900], ["Cox's Bazar", 'Cumilla, Chattogram, Ramu', 1800],
    ['Sylhet', 'Bhairab, Brahmanbaria, Habiganj', 1000], ['Rajshahi', 'Tangail, Natore', 850],
    ['Khulna', 'Mawa, Faridpur, Magura', 900], ['Rangpur', 'Tangail, Bogura, Gaibandha', 1000],
    ['Barishal', 'Mawa, Bhanga, Barishal Sadar', 750], ['Cumilla', 'Daudkandi, Chandina', 700]
  ].map(([destination, stops, fare], i) => ({ id: i + 1, name: `Dhaka – ${destination}`, start: 'Dhaka', end: destination, stops, fare }))
  const users = [
    { id: 1, name: 'Bangla Enterprise Admin', email: 'admin@banglaenterprise.com', pw: 'password', role: 'admin', sid: '', phone: '' },
    { id: 2, name: 'Demo Passenger', email: 'passenger@banglaenterprise.com', pw: 'password', role: 'student', sid: 'BE-2026-001', phone: '01700000000' },
    ...[['Ayesha Rahman', 'ayesha.rahman'], ['Sabbir Hossain', 'sabbir.hossain'], ['Nusrat Jahan', 'nusrat.jahan'], ['Tanvir Ahmed', 'tanvir.ahmed'], ['Mehedi Hasan', 'mehedi.hasan'], ['Farzana Akter', 'farzana.akter'], ['Rafi Islam', 'rafi.islam']].map(([name, email], i) => ({ id: i + 3, name, email: `${email}@banglaenterprise.com`, pw: 'password', role: 'student', sid: `BE-2026-00${i + 2}`, phone: `0170000000${i + 1}` }))
  ]
  const buses = [
    ['Enterprise Executive Coach', 'CHA-1234', 40], ['Enterprise City Coach', 'CHA-5678', 36], ['Greenline Intercity Coach', 'GA-2468', 40], ['North Star Coach', 'GHA-1357', 32], ['Night Journey Coach', 'KA-8642', 36], ['Riverland Coach', 'CHA-9753', 40], ['Northern Express Coach', 'RAJ-4826', 36], ['Coastal Comfort Coach', 'CTG-7315', 40]
  ].map(([name, number, cap], i) => ({ id: i + 1, name, number: `DHAKA-METRO-${number}`, cap, status: 'Active' }))
  const trips = [[1,1,'07:00'],[2,2,'07:30'],[3,3,'08:00'],[4,4,'08:30'],[5,5,'09:00'],[6,6,'09:30'],[7,7,'10:00'],[8,8,'10:30'],[5,1,'20:00'],[6,2,'20:30'],[7,3,'21:00'],[8,6,'21:30']]
  const schedules = trips.map(([bus, route, time], i) => ({ id: i + 1, bus, route, date: day(i < 8 ? 1 : 2), time, avail: buses[bus - 1].cap, status: 'Scheduled' }))
  const makeBooking = (uid, sch, seat, status, pay, paid) => { const s = schedules[sch - 1], r = routes[s.route - 1], u = users[uid - 1]; if (status !== 'Cancelled') s.avail--; return { id: uid - 1, uid, student: u.name, sid: u.sid, sch, bus: buses[s.bus - 1].name, route: r.name, date: s.date, time: s.time, seat, fare: r.fare, pay, trx: pay === 'cash' ? '' : `DEMO${uid}A8F`, paid, status, created: day(0) } }
  return { users, buses, routes, schedules,
    bookings: [makeBooking(2,1,3,'Approved','bkash',true),makeBooking(3,1,8,'Pending','cash',false),makeBooking(4,2,5,'Pending','nagad',false),makeBooking(5,3,11,'Approved','bkash',true),makeBooking(6,5,2,'Cancelled','cash',false),makeBooking(7,6,7,'Approved','nagad',true),makeBooking(8,9,4,'Pending','cash',false),makeBooking(9,10,14,'Approved','bkash',true)],
    notices: [
      { id: 1, title: "Cox's Bazar morning departure", body: "The first coach to Cox's Bazar leaves at 7:30 AM. Please arrive 15 minutes before departure.", date: day(0) },
      { id: 2, title: 'Overnight coach service', body: 'Selected intercity routes have evening departures. Reserve your seat from the schedules page.', date: day(-1) },
      { id: 3, title: 'Seat reservation guidelines', body: 'Please arrive at your pickup point 10 minutes early and keep your booking confirmation ready.', date: day(-3) },
      { id: 4, title: 'Welcome to Bangla Enterprise Transport', body: 'Browse schedules, reserve seats and manage your trip in one place. Demo payments are not processed.', date: day(-5) }
    ], messages: [], feedback: [
      { id: 1, name: 'Demo rider · Rahim', rating: 5, text: 'Booking my seat takes seconds, and I always know when the bus leaves.', date: day(-1) },
      { id: 2, name: 'Demo rider · Nusrat', rating: 5, text: 'The route map and fares are clear. No more waiting in long queues.', date: day(-2) },
      { id: 3, name: 'Demo rider · Tanvir', rating: 4, text: 'Notices about schedule changes are quick and helpful.', date: day(-3) },
      { id: 4, name: 'Demo rider · Ayesha', rating: 5, text: 'I can compare departure times and choose a convenient route.', date: day(-4) },
      { id: 5, name: 'Demo rider · Mehedi', rating: 5, text: 'The booking status and payment record are easy to find.', date: day(-5) }
    ] }
}
function readDemo() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      if (d && typeof d === 'object') {
        const keys = ['users', 'buses', 'routes', 'schedules', 'bookings', 'notices']
        if (keys.every(k => Array.isArray(d[k]))) {
          for (const k of ['messages', 'feedback']) if (!Array.isArray(d[k])) d[k] = []
          return d
        }
      }
    }
  } catch (e) {
    console.warn('Saved project data could not be loaded; demo data was restored.', e)
  }
  const d = seed()
  try { localStorage.setItem(KEY, JSON.stringify(d)) } catch (e) {}
  return d
}

function writeDemo(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); return ok() }
  catch (e) { return err('Could not save data. Check browser storage settings.') }
}

const demo = {
  async loadAll() { return readDemo() },
  async session() {
    try {
      const id = localStorage.getItem(ME)
      return readDemo().users.find(u => String(u.id) === String(id)) || null
    } catch (e) { return null }
  },
  async login(email, pw, role) {
    const u = readDemo().users.find(x => x.email === String(email).trim().toLowerCase() && x.pw === pw)
    if (!u) return err('Email or password is incorrect.')
    if (u.role !== role) return err('This account is not authorized for the ' + (role === 'admin' ? 'admin' : 'user') + ' portal.')
    try { localStorage.setItem(ME, u.id) } catch (e) {}
    return ok({ user: u })
  },
  async register(f) {
    const d = readDemo()
    const email = f.email.trim().toLowerCase()
    const sid = f.sid.trim().toUpperCase()
    if (d.users.some(u => u.email === email || (u.sid && u.sid.toUpperCase() === sid))) return err('This email or user ID is already registered.')
    d.users.push({ id: nextId(d.users), name: f.name, email, pw: f.pw, role: 'student', sid, phone: f.phone })
    return writeDemo(d)
  },
  async logout() { try { localStorage.removeItem(ME) } catch (e) {} },
  async add(resource, row) {
    const d = readDemo()
    if (!Array.isArray(d[resource])) return err('Unknown record type.')
    row.id = nextId(d[resource])
    d[resource].push(row)
    const r = writeDemo(d)
    return r.ok ? ok({ id: row.id }) : r
  },
  async update(resource, id, patch) {
    const d = readDemo()
    const x = (d[resource] || []).find(v => String(v.id) === String(id))
    if (!x) return err('Record not found.')
    Object.assign(x, patch)
    return writeDemo(d)
  },
  async remove(resource, id) {
    const d = readDemo()
    if (resource === 'buses' || resource === 'routes') {
      const key = resource === 'buses' ? 'bus' : 'route'
      const schedIds = d.schedules.filter(s => String(s[key]) === String(id)).map(s => String(s.id))
      d.bookings = d.bookings.filter(b => !schedIds.includes(String(b.sch)))
      d.schedules = d.schedules.filter(s => String(s[key]) !== String(id))
    }
    if (resource === 'schedules') d.bookings = d.bookings.filter(b => String(b.sch) !== String(id))
    d[resource] = (d[resource] || []).filter(v => String(v.id) !== String(id))
    return writeDemo(d)
  },
  async adjustSeats(id, delta) {
    const d = readDemo()
    const s = d.schedules.find(v => String(v.id) === String(id))
    if (!s) return err('Schedule not found.')
    s.avail = Math.max(0, Number(s.avail) + delta)
    return writeDemo(d)
  },
  async cancelScheduleBookings(id) {
    const d = readDemo()
    d.bookings.forEach(b => { if (String(b.sch) === String(id)) b.status = 'Cancelled' })
    return writeDemo(d)
  }
}

const map = {
  users: r => ({ id: r.id, name: r.full_name, email: r.email, role: r.role, sid: r.student_id || '', phone: r.phone || '' }),
  buses: r => ({ id: r.id, name: r.name, number: r.number, cap: r.capacity, status: r.status }),
  routes: r => ({ id: r.id, name: r.name, start: r.start_point, end: r.end_point, stops: r.stops || '', fare: Number(r.fare) }),
  schedules: r => ({ id: r.id, bus: r.bus_id, route: r.route_id, date: r.trip_date, time: String(r.trip_time || '').slice(0, 5), avail: r.seats_available, status: r.status }),
  bookings: r => ({ id: r.id, uid: r.user_id, student: r.student_name, sid: r.student_id, sch: r.schedule_id, bus: r.bus_name, route: r.route_name, date: r.trip_date, time: String(r.trip_time || '').slice(0, 5), seat: r.seat, fare: Number(r.fare), pay: r.pay_method, trx: r.trx || '', paid: !!r.paid, status: r.status, created: String(r.created_at || '').slice(0, 10) }),
  notices: r => ({ id: r.id, title: r.title, body: r.body, date: r.publish_date }),
  messages: r => ({ id: r.id, name: r.name, email: r.email, body: r.body, date: String(r.created_at || '').slice(0, 10) }),
  feedback: r => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, date: String(r.created_at || '').slice(0, 10) })
}

const fields = {
  buses: { name: 'name', number: 'number', cap: 'capacity', status: 'status' },
  routes: { name: 'name', start: 'start_point', end: 'end_point', stops: 'stops', fare: 'fare' },
  schedules: { bus: 'bus_id', route: 'route_id', date: 'trip_date', time: 'trip_time', avail: 'seats_available', status: 'status' },
  notices: { title: 'title', body: 'body', date: 'publish_date' },
  messages: { name: 'name', email: 'email', body: 'body' },
  feedback: { name: 'name', rating: 'rating', text: 'text' },
  users: { name: 'full_name', phone: 'phone', sid: 'student_id' },
  bookings: { uid: 'user_id', student: 'student_name', sid: 'student_id', sch: 'schedule_id', bus: 'bus_name', route: 'route_name', date: 'trip_date', time: 'trip_time', pay: 'pay_method' }
}

const toColumns = (resource, row) => {
  const m = fields[resource] || {}
  const out = {}
  for (const [k, v] of Object.entries(row)) if (k !== 'id') out[m[k] || k] = v
  return out
}

const tables = { users: 'profiles', buses: 'buses', routes: 'routes', schedules: 'schedules', bookings: 'bookings', notices: 'notices', messages: 'messages', feedback: 'feedback' }

const live = {
  async loadAll() {
    const out = empty()
    await Promise.all(Object.entries(tables).map(async ([key, table]) => {
      const { data, error } = await sb.from(table).select('*').order('id', { ascending: true })
      if (error) { console.warn('Could not load ' + table + ':', error.message); return }
      out[key] = (data || []).map(map[key])
    }))
    out.schedules.sort((a, b) => (a.date + ' ' + a.time).localeCompare(b.date + ' ' + b.time))
    out.notices.sort((a, b) => String(a.date).localeCompare(String(b.date)))
    const { data: students } = await sb.rpc('student_count')
    if (typeof students === 'number') out.studentCount = students
    return out
  },
  async session() {
    const { data: { session } } = await sb.auth.getSession()
    if (!session) return null
    const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
    return data ? map.users(data) : null
  },
  async login(email, pw, role) {
    const { data, error } = await sb.auth.signInWithPassword({ email: String(email).trim().toLowerCase(), password: pw })
    if (error) {
      if (/email not confirmed/i.test(error.message)) return err('Please confirm your email before signing in.')
      return err('Email or password is incorrect.')
    }
    const { data: profile } = await sb.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
    if (!profile || profile.role !== role) {
      await sb.auth.signOut()
      return err('This account is not authorized for the ' + (role === 'admin' ? 'admin' : 'user') + ' portal.')
    }
    return ok({ user: map.users(profile) })
  },
  async register(f) {
    const { data, error } = await sb.auth.signUp({
      email: f.email,
      password: f.pw,
      options: { data: { full_name: f.name, student_id: f.sid, phone: f.phone } }
    })
    if (error) return err(error.message)
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return err('This email is already registered.')
    }
    if (!data.session) return ok({ needsConfirm: true })
    return ok()
  },
  async logout() { await sb.auth.signOut() },
  async add(resource, row) {
    const { error } = await sb.from(tables[resource]).insert(toColumns(resource, row))
    return error ? err(error.message) : ok()
  },
  async update(resource, id, patch) {
    const { error } = await sb.from(tables[resource]).update(toColumns(resource, patch)).eq('id', id)
    return error ? err(error.message) : ok()
  },
  async remove(resource, id) {
    const { error } = await sb.from(tables[resource]).delete().eq('id', id)
    return error ? err(error.message) : ok()
  },
  async adjustSeats() { return ok() },
  async cancelScheduleBookings(id) {
    const { error } = await sb.from('bookings').update({ status: 'Cancelled' }).eq('schedule_id', id).neq('status', 'Cancelled')
    return error ? err(error.message) : ok()
  }
}

export const store = { mode: isLive ? 'supabase' : 'demo', ...(isLive ? live : demo) }
