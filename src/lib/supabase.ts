import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL  || 'https://placeholder.supabase.co'
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'

/** Browser-side Supabase client (use in Client Components) */
export const supabase = createBrowserClient(supabaseUrl, supabaseAnon)

/** Helper: get the current session user */
export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/** Helper: get the current user's profile row */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data
}
