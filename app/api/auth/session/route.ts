import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET() {
  try {
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('sb-access-token')?.value
    const refreshToken = cookieStore.get('sb-refresh-token')?.value

    if (!accessToken) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
      },
    })

    // Set the session on the server-side client
    const { data: { user: authUser }, error } = await supabase.auth.getUser(accessToken)

    if (error || !authUser) {
      // Try refresh token if access token is expired
      if (refreshToken) {
        const { data: refreshData, error: refreshError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        
        if (!refreshError && refreshData.user && refreshData.session) {
          // Update cookies with new session
          cookieStore.set('sb-access-token', refreshData.session.access_token, {
            path: '/',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: refreshData.session.expires_in,
          })
          
          if (refreshData.session.refresh_token) {
            cookieStore.set('sb-refresh-token', refreshData.session.refresh_token, {
              path: '/',
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              maxAge: 60 * 60 * 24 * 30,
            })
          }
          
          // Fetch profile for the refreshed user
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', refreshData.user.id)
            .maybeSingle()

          return NextResponse.json({ 
            user: refreshData.user,
            profile,
            session: refreshData.session 
          })
        }
      }
      return NextResponse.json({ user: null, profile: null }, { status: 401 })
    }

    // Fetch profile for the current user
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle()

    return NextResponse.json({ 
      user: authUser,
      profile,
      accessToken // Pass token back to sync client
    })
  } catch (error) {
    console.error('Session API error:', error)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}
