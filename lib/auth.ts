import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { User } from './types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function getServerUser(): Promise<{ user: any; profile: User | null; supabase: any }> {
  const cookieStore = await cookies()
  const accessToken = (await cookieStore).get('sb-access-token')?.value
  const refreshToken = (await cookieStore).get('sb-refresh-token')?.value

  const defaultClient = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false }
  })

  if (!accessToken) {
    console.log('getServerUser: No access token in cookies')
    return { user: null, profile: null, supabase: defaultClient }
  }

  try {
    let authUser = null
    let currentToken = accessToken

    // 1. Get user from token
    const { data: { user }, error: authError } = await defaultClient.auth.getUser(accessToken)
    authUser = user

    // 2. Handle expired token
    if (authError || !authUser) {
      if (refreshToken) {
        console.log('getServerUser: Token expired, attempting refresh...')
        const { data: refreshData, error: refreshError } = await defaultClient.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        
        if (!refreshError && refreshData.user && refreshData.session) {
          console.log('getServerUser: Refresh success')
          authUser = refreshData.user
          currentToken = refreshData.session.access_token
        } else {
          console.log('getServerUser: Refresh failed', refreshError?.message)
        }
      }
    }

    if (!authUser) {
      return { user: null, profile: null, supabase: defaultClient }
    }

    // 3. Create authenticated client (to pass RLS)
    const authClient = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: `Bearer ${currentToken}` } }
    })

    let { data: profile, error: profileError } = await authClient
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle()

    // 4. Self-healing: Create profile if missing
    if (!profile && authUser) {
      console.log('getServerUser: Profile missing, auto-creating self-healing profile...')
      const { data: newProfile, error: upsertError } = await authClient
        .from('users')
        .upsert({
          id: authUser.id,
          email: authUser.email,
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
          store_name: authUser.user_metadata?.store_name || 'My Store',
          role: 'admin'
        })
        .select()
        .single()

      if (!upsertError) {
        profile = newProfile
      } else {
        console.error('getServerUser: Self-healing failed:', upsertError.message)
      }
    }

    return { user: authUser, profile, supabase: authClient }
  } catch (error) {
    console.error('getServerUser: Unexpected error:', error)
    return { user: null, profile: null, supabase: defaultClient }
  }
}
