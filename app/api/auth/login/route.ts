import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
      },
    })

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }

    if (!data.session) {
      return NextResponse.json({ error: 'No session returned' }, { status: 401 })
    }

    // Set session cookies using next/headers
    const cookieStore = await cookies()
    
    // Supabase tokens
    cookieStore.set('sb-access-token', data.session.access_token, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: data.session.expires_in,
    })
    
    cookieStore.set('sb-refresh-token', data.session.refresh_token, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    // Fetch user profile with the authenticated client
    const authSupabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
      global: {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      },
    })

    let { data: profile } = await authSupabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle()

    // Self-healing: if profile is missing, create it using metadata or email
    if (!profile) {
      console.log('Login: Profile missing, creating self-healing profile...')
      const { data: newProfile, error: insertError } = await authSupabase
        .from('users')
        .upsert({
          id: data.user.id,
          email: data.user.email!,
          full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
          store_name: data.user.user_metadata?.store_name || 'My Store',
          role: 'admin',
        })
        .select()
        .single()
      
      if (!insertError) {
        profile = newProfile
      } else {
        console.error('Login: Self-healing failed:', insertError)
      }
    }

    return NextResponse.json({ 
      user: data.user,
      profile,
      session: data.session 
    })
  } catch (error) {
    console.error('Login API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
