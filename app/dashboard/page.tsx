import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

interface DashboardStats {
  totalSales: number
  totalOrders: number
  totalProducts: number
  totalRevenue: number
  dailySales: Array<{ date: string; sales: number; orders: number }>
  weeklySales: Array<{ week: string; revenue: number }>
}

import DashboardCharts from '@/components/dashboard/dashboard-charts'

export default async function DashboardPage() {
  const { profile: user, supabase } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  // Get total products
  const { count: productCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('store_id', user.id)

  // Get transactions summary
  const { data: transactions } = await supabase
    .from('transactions')
    .select('id, total, created_at, items_count')
    .eq('store_id', user.id)
    .eq('payment_status', 'completed')

  let totalRevenue = 0
  let totalOrders = 0
  const dailyData: Record<string, { sales: number; orders: number }> = {}

  transactions?.forEach((tx) => {
    totalRevenue += tx.total
    totalOrders += 1

    const date = new Date(tx.created_at).toLocaleDateString('id-ID', {
      month: 'short',
      day: 'numeric',
    })

    if (!dailyData[date]) {
      dailyData[date] = { sales: 0, orders: 0 }
    }
    dailyData[date].sales += tx.total
    dailyData[date].orders += 1
  })

  const dailySales = Object.entries(dailyData)
    .map(([date, data]) => ({
      date,
      sales: data.sales,
      orders: data.orders,
    }))
    .slice(-7)

  const stats: DashboardStats = {
    totalSales: transactions?.length || 0,
    totalOrders,
    totalProducts: productCount || 0,
    totalRevenue,
    dailySales,
    weeklySales: [], // Can be implemented similarly
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Ringkasan</h1>
        <p className="text-gray-600 mt-1">Selamat datang di sistem kasir Anda</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-gray-600 mt-1">Semua transaksi</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pesanan</CardTitle>
            <ShoppingCart className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-gray-600 mt-1">Transaksi selesai</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produk</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-gray-600 mt-1">Dalam katalog</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Pesanan</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0)}
            </div>
            <p className="text-xs text-gray-600 mt-1">Per transaksi</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts - Wrap in Client Component if needed for Recharts */}
      <DashboardCharts stats={stats} />
    </div>
  )
}

