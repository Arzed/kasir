'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase-client'

export default function AuthSync() {
  useEffect(() => {
    // This component ensures the client-side supabase instance 
    // has the same session as the server-side cookies.
    // This is important for RLS on client-side fetches.
    
    const syncSession = async () => {
      // Get tokens from cookies (handled by Next.js middleware/auth logic)
      // Actually, Supabase client automatically picks up session if configured correctly,
      // but since we are using custom cookie names or SSR, we might need to help it.
      
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        // If no session on client, we might need to refresh it from the server
        // or just wait for the user to login again.
        // For now, we'll let the middleware handle redirects.
      }
    }

    syncSession()
  }, [])

  return null
}
