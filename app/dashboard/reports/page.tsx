import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import ReportsClient from '@/components/reports/reports-client'

export default async function ReportsPage() {
  const { profile: user } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Laporan</h1>
        <p className="text-gray-600 mt-1">Analisis penjualan dan performa bisnis Anda</p>
      </div>

      <ReportsClient user={user} />
    </div>
  )
}
