'use client'

import { useState } from 'react'
import { Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Plus, Minus } from 'lucide-react'

interface ProductSelectorProps {
  product: Product
  onAdd: (quantity: number) => void
}

export default function ProductSelector({ product, onAdd }: ProductSelectorProps) {
  const [quantity, setQuantity] = useState(1)

  const handleAdd = () => {
    if (quantity > 0 && quantity <= product.quantity_in_stock) {
      onAdd(quantity)
      setQuantity(1)
    }
  }

  const isOutOfStock = product.quantity_in_stock === 0

  return (
    <div
      className={`p-4 border rounded-lg flex flex-col ${
        isOutOfStock ? 'opacity-50' : 'hover:shadow-md'
      } transition-shadow`}
    >
      <div className="flex-1">
        <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
        <p className="text-xs text-gray-600 mt-1">{product.sku}</p>
      </div>

      <div className="mt-3 space-y-2">
        <div className="text-lg font-bold text-blue-600">${product.price.toFixed(2)}</div>
        <div className="text-xs text-gray-600">
          Stock: {product.quantity_in_stock}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          disabled={isOutOfStock}
        >
          <Minus size={14} />
        </Button>
        <input
          type="number"
          min="1"
          max={product.quantity_in_stock}
          value={quantity}
          onChange={(e) => setQuantity(Math.min(product.quantity_in_stock, Math.max(1, parseInt(e.target.value) || 1)))}
          className="w-10 text-center border rounded py-1 text-sm"
          disabled={isOutOfStock}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => setQuantity(Math.min(product.quantity_in_stock, quantity + 1))}
          disabled={isOutOfStock}
        >
          <Plus size={14} />
        </Button>
      </div>

      <Button
        onClick={handleAdd}
        disabled={isOutOfStock}
        className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white"
        size="sm"
      >
        {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
      </Button>
    </div>
  )
}
