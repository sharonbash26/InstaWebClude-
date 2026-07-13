import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  // Warn loudly, but don't crash — the UI should still render so the user can
  // see the app before wiring up their Supabase project.
  console.warn(
    'Missing Supabase env vars. Copy .env.example to .env.local and fill in ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Auth and data will not work ' +
      'until these are set.'
  )
}

// Fall back to harmless placeholder values so createClient() does not throw when
// env vars are missing. Real network calls will simply fail until keys are added.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
)
