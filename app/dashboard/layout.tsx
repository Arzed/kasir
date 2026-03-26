import { redirect } from 'next/navigation'
import Sidebar from '@/components/dashboard/sidebar'
import Topbar from '@/components/dashboard/topbar'
// import NotificationManager from '@/components/dashboard/notification-manager'
import AuthSync from '@/components/auth/auth-sync'
import { getServerUser } from '@/lib/auth'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { profile: user } = await getServerUser()
  // console.log('user', user)
  if (!user) {
    redirect('/auth')
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AuthSync />
      {/* <NotificationManager user={user} /> */}
      <Sidebar user={user} className="hidden lg:flex w-64 border-r border-gray-200 sticky top-0" />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar user={user} />
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
