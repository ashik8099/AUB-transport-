import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'

const envPath = path.join(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
  }
}

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Add VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Secret key) to .env, then run npm run seed:users')
  process.exit(1)
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
const users = [
  { email: 'admin@aub.edu.bd', password: 'password', full_name: 'AUB Administrator', student_id: '', phone: '', role: 'admin' },
  { email: 'student@aub.edu.bd', password: 'password', full_name: 'Demo Student', student_id: 'AUB-2026-001', phone: '01700000000', role: 'student' },
  { email: 'rahim@aub.edu.bd', password: 'password', full_name: 'Rahim Ahmed', student_id: 'AUB-2026-002', phone: '01700000001', role: 'student' },
  { email: 'nusrat@aub.edu.bd', password: 'password', full_name: 'Nusrat Jahan', student_id: 'AUB-2026-003', phone: '01700000002', role: 'student' },
  { email: 'tanvir@aub.edu.bd', password: 'password', full_name: 'Tanvir Hossain', student_id: 'AUB-2026-004', phone: '01700000003', role: 'student' }
]

const listed = await sb.auth.admin.listUsers()
if (listed.error) {
  console.error('Could not list users:', listed.error.message)
  process.exit(1)
}
const existing = new Set((listed.data.users || []).map(u => String(u.email).toLowerCase()))

let created = 0
for (const u of users) {
  if (existing.has(u.email)) continue
  const { error } = await sb.auth.admin.createUser({
    email: u.email,
    password: u.password,
    email_confirm: true,
    user_metadata: { full_name: u.full_name, student_id: u.student_id, phone: u.phone }
  })
  if (error) console.error('Failed for ' + u.email + ': ' + error.message)
  else created++
}

const { error: roleError } = await sb.from('profiles').update({ role: 'admin' }).eq('email', 'admin@aub.edu.bd')
if (roleError) {
  console.error('Could not promote admin profile. Run this in Supabase SQL Editor:')
  console.error("update public.profiles set role = 'admin' where email = 'admin@aub.edu.bd';")
}

console.log('Created ' + created + ' users, skipped ' + (users.length - created) + ' existing accounts.')
