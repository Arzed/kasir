'use client'

import { Transaction, TransactionItem } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Printer } from 'lucide-react'

interface TransactionDetailsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: Transaction | null
  items: TransactionItem[]
  onPrint: () => void
}

export default function TransactionDetails({
  open,
  onOpenChange,
  transaction,
  items,
  onPrint,
}: TransactionDetailsProps) {
  if (!transaction) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Transaction Receipt</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header */}
          <div className="text-center border-b pb-4">
            <h2 className="text-2xl font-bold">Receipt</h2>
            <p className="text-gray-600 mt-1">{transaction.transaction_number}</p>
            <p className="text-sm text-gray-500">
              {new Date(transaction.created_at).toLocaleString()}
            </p>
          </div>

          {/* Customer Info */}
          {transaction.customer_name && (
            <div className="border-b pb-4">
              <h3 className="font-semibold mb-2">Customer</h3>
              <p>{transaction.customer_name}</p>
              {transaction.customer_phone && <p className="text-sm text-gray-600">{transaction.customer_phone}</p>}
              {transaction.customer_email && <p className="text-sm text-gray-600">{transaction.customer_email}</p>}
            </div>
          )}

          {/* Items */}
          <div className="border-b pb-4">
            <h3 className="font-semibold mb-3">Items</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Description</th>
                  <th className="text-right py-2">Qty</th>
                  <th className="text-right py-2">Price</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-2">{(item as any).products?.name || 'Item'}</td>
                    <td className="text-right">{item.quantity}</td>
                    <td className="text-right">${item.unit_price.toFixed(2)}</td>
                    <td className="text-right">${item.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${transaction.subtotal.toFixed(2)}</span>
            </div>
            {transaction.discount_amount > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Discount ({transaction.discount_percentage}%):</span>
                <span>-${transaction.discount_amount.toFixed(2)}</span>
              </div>
            )}
            {transaction.tax_amount > 0 && (
              <div className="flex justify-between text-blue-600">
                <span>Tax ({transaction.tax_percentage}%):</span>
                <span>+${transaction.tax_amount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total:</span>
              <span>${transaction.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Info */}
          <div className="border-t pt-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method:</span>
              <span className="capitalize font-medium">{transaction.payment_method}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-gray-600">Status:</span>
              <span className="capitalize font-medium">{transaction.payment_status}</span>
            </div>
          </div>

          {transaction.notes && (
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600">Notes:</p>
              <p className="text-sm">{transaction.notes}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={onPrint} className="bg-blue-600 hover:bg-blue-700">
            <Printer size={16} className="mr-2" />
            Print Receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
