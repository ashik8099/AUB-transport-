import { createClient } from '@supabase/supabase-js'

const clean = v => String(v || '').trim()
export const SUPABASE_URL = clean(import.meta.env.VITE_SUPABASE_URL)
export const SUPABASE_KEY = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)
export const isLive = /^https:\/\/.+\.supabase\.co$/.test(SUPABASE_URL) && SUPABASE_KEY.length > 20
export const MODE = isLive ? 'supabase' : 'demo'
export const sb = isLive
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null
