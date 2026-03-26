'use client'

import { useEffect, useState } from 'react'
import { User } from '@/lib/types'
import { supabase } from '@/lib/supabase-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

import { formatCurrency } from '@/lib/utils'

interface SalesReport {
  date: string
  sales: number
  orders: number
  revenue: number
}

interface ProductSalesReport {
  name: string
  quantity: number
  revenue: number
}

export default function ReportsClient({ user }: { user: User }) {
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  )
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  const [dailySales, setDailySales] = useState<SalesReport[]>([])
  const [productSales, setProductSales] = useState<ProductSalesReport[]>([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalOrders, setTotalOrders] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
  }, [startDate, endDate])

  const fetchReports = async () => {
    try {
      setLoading(true)

      // Fetch transactions in date range
      const { data: transactions } = await supabase
        .from('transactions')
        .select('*, transaction_items(*)')
        .eq('store_id', user.id)
        .eq('payment_status', 'completed')
        .gte('created_at', `${startDate}T00:00:00`)
        .lte('created_at', `${endDate}T23:59:59`)
        .order('created_at', { ascending: true })

      if (!transactions) {
        setDailySales([])
        setProductSales([])
        setTotalRevenue(0)
        setTotalOrders(0)
        return
      }

      // Build daily sales report
      const dailyData: Record<string, SalesReport> = {}
      let revenue = 0
      let orders = 0

      transactions.forEach((tx) => {
        revenue += tx.total
        orders += 1

        const date = new Date(tx.created_at).toLocaleDateString('id-ID', {
          month: 'short',
          day: 'numeric',
        })

        if (!dailyData[date]) {
          dailyData[date] = { date, sales: 0, orders: 0, revenue: 0 }
        }
        dailyData[date].sales += 1
        dailyData[date].orders += tx.items_count
        dailyData[date].revenue += tx.total
      })

      // Fetch product sales
      const { data: productData } = await supabase
        .from('transaction_items')
        .select('product_id, products(name), quantity, total')
        .in(
          'transaction_id',
          transactions.map((t) => t.id)
        )

      const productSalesMap: Record<string, ProductSalesReport> = {}
      productData?.forEach((item: any) => {
        const productName = item.products?.name || 'Unknown'
        if (!productSalesMap[item.product_id]) {
          productSalesMap[item.product_id] = {
            name: productName,
            quantity: 0,
            revenue: 0,
          }
        }
        productSalesMap[item.product_id].quantity += item.quantity
        productSalesMap[item.product_id].revenue += item.total
      })

      setDailySales(Object.values(dailyData))
      setProductSales(
        Object.values(productSalesMap)
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10)
      )
      setTotalRevenue(revenue)
      setTotalOrders(orders)
    } catch (error) {
      toast.error('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const exportCSV = () => {
    const headers = ['Tanggal', 'Transaksi', 'Produk Terjual', 'Pendapatan']
    const rows = dailySales.map((d) => [d.date, d.sales, d.orders, d.revenue])

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-penjualan-${startDate}-ke-${endDate}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('Laporan berhasil diekspor')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Mulai
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Selesai
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button
              onClick={exportCSV}
              disabled={dailySales.length === 0}
              className="bg-green-600 hover:bg-green-700"
            >
              <Download size={16} className="mr-2" />
              Ekspor CSV
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {formatCurrency(totalRevenue)}
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {dailySales.length} hari data
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Pesanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{totalOrders}</div>
            <p className="text-xs text-gray-600 mt-1">
              Rata-rata: {totalOrders > 0 ? formatCurrency(totalRevenue / totalOrders) : 'Rp 0'} per pesanan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tren Penjualan Harian</CardTitle>
          </CardHeader>
          <CardContent>
            {dailySales.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailySales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value), 'Pendapatan']}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Pendapatan" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                Tidak ada data untuk periode yang dipilih
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transaksi Harian</CardTitle>
          </CardHeader>
          <CardContent>
            {dailySales.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dailySales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sales" fill="#10b981" name="Transaksi" />
                  <Bar dataKey="orders" fill="#f59e0b" name="Produk Terjual" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                Tidak ada data untuk periode yang dipilih
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>10 Produk Teratas</CardTitle>
        </CardHeader>
        <CardContent>
          {productSales.length > 0 ? (
            <div className="space-y-3">
              {productSales.map((product, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      {product.quantity} unit terjual
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(product.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">Tidak ada data</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
