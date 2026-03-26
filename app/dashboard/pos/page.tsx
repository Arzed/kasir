import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import POSClient from '@/components/pos/pos-client'

export default async function POSPage() {
  const { profile: user } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  return <POSClient user={user} />
}
