'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import { useCartStore } from '@/lib/cart-store'
import { CartItem, User } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Trash2, DollarSign } from 'lucide-react'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency } from '@/lib/utils'

interface CartSummaryProps {
  user: User
  items: CartItem[]
  discountPercentage: number
  taxPercentage: number
  onDiscountChange: (value: number) => void
  onTaxChange: (value: number) => void
  onRemoveItem: (productId: string) => void
  onUpdateItem: (productId: string, quantity: number) => void
  onClear: () => void
  isMobile?: boolean
  onSuccess?: () => void
}

export default function CartSummary({
  user,
  items,
  discountPercentage,
  taxPercentage,
  onDiscountChange,
  onTaxChange,
  onRemoveItem,
  onUpdateItem,
  onClear,
  isMobile,
  onSuccess,
}: CartSummaryProps) {
  const [loading, setLoading] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'digital_wallet' | 'check'>('cash')

  const calculateSubtotal = () => {
    return items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0)
  }

  const subtotal = calculateSubtotal()
  const discountAmount = (subtotal * discountPercentage) / 100
  const taxAmount = ((subtotal - discountAmount) * taxPercentage) / 100
  const total = subtotal - discountAmount + taxAmount

  const handleCheckout = async () => {
    if (items.length === 0) return
    setLoading(true)

    try {
      const transactionNumber = `TRX-${Date.now()}`
      
      const { data: transaction, error: txError } = await supabase
        .from('transactions')
        .insert({
          store_id: user.id,
          cashier_id: user.id, // Menyertakan ID kasir (user yang login)
          transaction_number: transactionNumber,
          customer_name: customerName || null,
          customer_phone: customerPhone || null,
          subtotal,
          discount_amount: discountAmount,
          tax_amount: taxAmount,
          total,
          payment_method: paymentMethod,
          payment_status: 'completed',
          items_count: items.length,
        })
        .select()
        .maybeSingle()

      if (txError) throw txError
      if (!transaction) throw new Error('Gagal membuat data transaksi')

      const transactionItems = items.map((item) => ({
        transaction_id: transaction.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.unit_price * item.quantity, // Menambahkan kolom subtotal yang wajib
        total: item.unit_price * item.quantity,
      }))

      const { error: itemsError } = await supabase
        .from('transaction_items')
        .insert(transactionItems)

      if (itemsError) throw itemsError

      toast.success('Transaksi berhasil!')
      onClear()
      setCustomerName('')
      setCustomerPhone('')
      if (onSuccess) onSuccess()
    } catch (error) {
      toast.error('Gagal memproses transaksi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className={`flex flex-col h-full ${!isMobile ? 'sticky top-24' : ''}`}>
      {!isMobile && (
        <CardHeader className="border-b p-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <DollarSign className="text-green-600" />
            Ringkasan Belanja
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className={`flex-1 overflow-y-auto p-4 space-y-4 ${isMobile ? 'max-h-[50vh]' : ''}`}>
        {/* Customer Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 pb-4 border-b">
          <Input
            placeholder="Nama Pelanggan (Opsional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="text-sm"
          />
          <Input
            placeholder="No. Telepon (Opsional)"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Cart Items */}
        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-center text-gray-500 py-10">Keranjang kosong</p>
          ) : (
            items.map((item) => (
              <div key={item.product_id} className="flex justify-between items-start gap-2 group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.product_name}</p>
                  <p className="text-xs text-gray-600">
                    {item.quantity} x {formatCurrency(item.unit_price)}
                  </p>
                </div>
                <div className="text-right flex items-center gap-2">
                  <p className="text-sm font-bold whitespace-nowrap">
                    {formatCurrency(item.unit_price * item.quantity)}
                  </p>
                  <button
                    onClick={() => onRemoveItem(item.product_id)}
                    className="text-red-500 hover:text-red-700 p-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      <div className={`p-4 border-t bg-gray-50 space-y-3 ${isMobile ? 'pb-10' : ''}`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Diskon (%)</span>
            <Input
              type="number"
              className="w-16 h-7 text-right text-xs"
              value={discountPercentage}
              onChange={(e) => onDiscountChange(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Pajak (%)</span>
            <Input
              type="number"
              className="w-16 h-7 text-right text-xs"
              value={taxPercentage}
              onChange={(e) => onTaxChange(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="flex justify-between items-center font-bold text-blue-600 border-t pt-1 col-span-2">
            <span className="text-gray-900">Total</span>
            <span className="text-lg">{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="pt-2">
          <label className="text-[10px] uppercase font-bold text-gray-400 mb-1.5 block">Metode Pembayaran</label>
          <div className="grid grid-cols-3 gap-2">
            {(['cash', 'card', 'digital_wallet'] as const).map((method) => (
              <Button
                key={method}
                variant={paymentMethod === method ? 'default' : 'outline'}
                size="sm"
                className="text-[10px] sm:text-xs h-8 px-1"
                onClick={() => setPaymentMethod(method)}
              >
                {method === 'cash' ? 'Tunai' : method === 'card' ? 'Kartu' : 'Digital'}
              </Button>
            ))}
          </div>
        </div>

        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base font-bold shadow-lg"
          disabled={items.length === 0 || loading}
          onClick={handleCheckout}
        >
          {loading ? <Spinner size="sm" className="mr-2" /> : null}
          BAYAR SEKARANG
        </Button>
      </div>
    </Card>
  )
}
