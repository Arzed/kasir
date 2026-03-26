'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Receipt, 
  BarChart3, 
  Settings,
} from 'lucide-react'
import { User } from '@/lib/types'
import LogoutButton from './logout-button'

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Produk', icon: Package },
  { href: '/dashboard/pos', label: 'Kasir (POS)', icon: ShoppingCart },
  { href: '/dashboard/transactions', label: 'Transaksi', icon: Receipt },
  { href: '/dashboard/reports', label: 'Laporan', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
]

interface SidebarProps {
  user: User | null
  className?: string
  onItemClick?: () => void
}

export default function Sidebar({ user, className = '', onItemClick }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className={`bg-white flex flex-col h-full ${className}`}>
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-900 font-sans">MiniMarket</h1>
        <p className="text-sm text-gray-600 mt-1">{user?.store_name || 'Sistem Kasir'}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-900 border-l-4 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <LogoutButton />
      </div>
    </aside>
  )
}
