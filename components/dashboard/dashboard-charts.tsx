'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

import { formatCurrency } from '@/lib/utils'

interface DashboardStats {
  dailySales: Array<{ date: string; sales: number; orders: number }>
}

export default function DashboardCharts({ stats }: { stats: DashboardStats }) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-[400px] flex items-center justify-center">
          <p className="text-gray-400">Memuat grafik...</p>
        </Card>
        <Card className="h-[400px] flex items-center justify-center">
          <p className="text-gray-400">Memuat grafik...</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Penjualan Harian</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.dailySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.dailySales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                <Tooltip formatter={(value: number) => [formatCurrency(value), 'Penjualan']} />
                <Legend />
                <Bar dataKey="sales" fill="#3b82f6" name="Penjualan (Rp)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Tidak ada data penjualan
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pesanan Harian</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.dailySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.dailySales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip labelFormatter={(label) => `Tanggal: ${label}`} formatter={(value: number) => [value, 'Pesanan']} />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="#10b981" name="Pesanan" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Tidak ada data pesanan
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
