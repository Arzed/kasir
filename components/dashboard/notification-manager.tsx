'use client'

import { useEffect } from 'react'
import { User } from '@/lib/types'
import { supabase } from '@/lib/supabase-client'

interface NotificationManagerProps {
  user: User
}

export default function NotificationManager({ user }: NotificationManagerProps) {
  useEffect(() => {
    if (!('Notification' in window)) {
      console.warn('Browser tidak mendukung notifikasi push')
      return
    }

    const requestPermission = async () => {
      try {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          // Note: In a real app, you'd use firebase/messaging here to get the token
          // Since we don't have the firebase-messaging-sw.js and SDK fully set up yet,
          // this is the placeholder logic for saving the token.
          
          /*
          import { getToken } from 'firebase/messaging';
          import { messaging } from '@/lib/firebase-client';
          
          const token = await getToken(messaging, { 
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY 
          });
          
          if (token) {
            await supabase
              .from('fcm_tokens')
              .upsert({ 
                user_id: user.id, 
                token: token,
                device_type: /Mobi/.test(navigator.userAgent) ? 'mobile' : 'desktop'
              }, { onConflict: 'user_id, token' });
          }
          */
        }
      } catch (error) {
        console.error('Gagal mendapatkan izin notifikasi:', error)
      }
    }

    requestPermission()
  }, [user.id])

  return null // Komponen ini hanya untuk side effect
}
