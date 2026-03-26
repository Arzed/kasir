'use client'

import { useState } from 'react'
import { Bell, User as UserIcon, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { User } from '@/lib/types'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import Sidebar from './sidebar'

interface TopbarProps {
  user: User | null
}

export default function Topbar({ user }: TopbarProps) {
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-white border-b border-gray-200 h-16 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {/* Mobile Menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu size={20} className="text-gray-600" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Menu Navigasi</SheetTitle>
            </SheetHeader>
            <Sidebar user={user} className="h-full border-r" onItemClick={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <h2 className="text-sm sm:text-lg font-semibold text-gray-900 line-clamp-1">
          {user?.full_name && `Selamat Datang, ${user.full_name}`}
        </h2>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <Button variant="ghost" size="icon" className="hidden sm:flex">
          <Bell size={20} className="text-gray-600" />
        </Button>
        <Button variant="ghost" size="icon">
          <UserIcon size={20} className="text-gray-600" />
        </Button>
      </div>
    </header>
  )
}
