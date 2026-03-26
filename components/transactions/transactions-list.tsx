'use client'

import { useState } from 'react'
import { Transaction, TransactionItem, User } from '@/lib/types'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Eye, Search } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase-client'
import TransactionDetails from '@/components/transactions/transaction-details'

import { formatCurrency, formatDate } from '@/lib/utils'

interface TransactionsListProps {
  initialTransactions: Transaction[]
  user: User
}

export default function TransactionsList({ initialTransactions, user }: TransactionsListProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [selectedItems, setSelectedItems] = useState<TransactionItem[]>([])
  const [showDetails, setShowDetails] = useState(false)

  const handleViewDetails = async (transaction: Transaction) => {
    try {
      const { data: items, error } = await supabase
        .from('transaction_items')
        .select('*, products(name, sku)')
        .eq('transaction_id', transaction.id)

      if (error) throw error

      setSelectedTransaction(transaction)
      setSelectedItems(items || [])
      setShowDetails(true)
    } catch (error) {
      toast.error('Gagal memuat detail transaksi')
    }
  }

  const handlePrint = () => {
    if (!selectedTransaction) return
    window.print()
  }

  const filteredTransactions = transactions.filter(
    (t) =>
      t.transaction_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.customer_name?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  )

  return (
    <>
      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Cari nomor transaksi atau nama pelanggan..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Transaksi tidak ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[120px]">No. Transaksi</TableHead>
                    <TableHead className="min-w-[150px]">Waktu</TableHead>
                    <TableHead className="hidden md:table-cell">Pelanggan</TableHead>
                    <TableHead className="hidden sm:table-cell">Item</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead className="hidden lg:table-cell">Metode</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono text-xs sm:text-sm">
                        {transaction.transaction_number}
                        <div className="md:hidden text-[10px] text-gray-500 mt-1">
                          {transaction.customer_name || 'Umum'}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs sm:text-sm">
                        {formatDate(transaction.created_at)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        {transaction.customer_name ? (
                          <div>
                            <p className="font-medium">{transaction.customer_name}</p>
                            {transaction.customer_phone && (
                              <p className="text-xs text-gray-600">{transaction.customer_phone}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-gray-500">Umum</p>
                        )}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm">{transaction.items_count} item</TableCell>
                      <TableCell className="font-bold text-sm sm:text-base">
                        {formatCurrency(transaction.total)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell capitalize text-sm">
                        {transaction.payment_method === 'cash' ? 'Tunai' : transaction.payment_method === 'card' ? 'Kartu' : 'Digital'}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] sm:text-xs font-medium">
                          Selesai
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 sm:px-3 text-xs sm:text-sm"
                          onClick={() => handleViewDetails(transaction)}
                        >
                          <Eye size={14} className="sm:mr-1" />
                          <span className="hidden sm:inline">Detail</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionDetails
        open={showDetails}
        onOpenChange={setShowDetails}
        transaction={selectedTransaction}
        items={selectedItems}
        onPrint={handlePrint}
      />
    </>
  )
}
