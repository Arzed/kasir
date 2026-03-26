import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import TransactionsList from '@/components/transactions/transactions-list'

export default async function TransactionsPage() {
  const { profile: user, supabase } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('store_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Transaksi</h1>
        <p className="text-gray-600 mt-1">Lihat dan kelola semua transaksi penjualan</p>
      </div>

      <TransactionsList initialTransactions={transactions || []} user={user} />
    </div>
  )
}
