import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import SettingsClient from '@/components/settings/settings-client'

export default async function SettingsPage() {
  const { profile: user } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Pengaturan</h1>
        <p className="text-gray-600 mt-1">Kelola toko dan pengaturan akun Anda</p>
      </div>

      <SettingsClient user={user} />
    </div>
  )
}
