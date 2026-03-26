'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function LogoutButton() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Logout failed')
      }

      router.push('/auth')
      router.refresh()
    } catch (error) {
      toast.error('Gagal keluar sesi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleLogout}
      variant="outline"
      disabled={loading}
      className="w-full flex items-center gap-2"
    >
      <LogOut size={16} />
      {loading ? 'Mengeluarkan...' : 'Keluar'}
    </Button>
  )
}
