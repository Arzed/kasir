'use client'

import { useEffect, useState } from 'react'
import { Product, User } from '@/lib/types'
import { supabase } from '@/lib/supabase-client'
import { useCartStore } from '@/lib/cart-store'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Grid, List, ShoppingCart as CartIcon } from 'lucide-react'
import { toast } from 'sonner'
import ProductSelector from '@/components/pos/product-selector'
import CartSummary from '@/components/pos/cart-summary'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

import { formatCurrency } from '@/lib/utils'

interface POSClientProps {
  user: User
}

export default function POSClient({ user }: POSClientProps) {
  const {
    items,
    discountPercentage,
    taxPercentage,
    setDiscount,
    setTax,
    removeItem,
    updateItem,
    clearCart,
  } = useCartStore()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [barcodeInput, setBarcodeInput] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showCartMobile, setShowCartMobile] = useState(false)

  const cartItemsCount = items.reduce((acc, item) => acc + item.quantity, 0)
  const cartTotal = items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', user.id)
        .eq('is_active', true)
        .order('name')

      setProducts(data || [])
    } catch (error) {
      toast.error('Gagal memuat produk')
    } finally {
      setLoading(false)
    }
  }

  const handleBarcodeInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const product = products.find(
        (p) => p.barcode === barcodeInput || p.sku === barcodeInput
      )
      if (product) {
        useCartStore.setState((state) => {
          const existingItem = state.items.find((i) => i.product_id === product.id)
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.product_id === product.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            }
          }
          return {
            items: [
              ...state.items,
              {
                product_id: product.id,
                product_name: product.name,
                quantity: 1,
                unit_price: product.price,
                discount_percentage: 0,
                tax_percentage: taxPercentage,
              },
            ],
          }
        })
        toast.success(`${product.name} dimasukkan ke keranjang`)
      } else {
        toast.error('Produk tidak ditemukan')
      }
      setBarcodeInput('')
    }
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-600">Memuat Kasir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20 lg:pb-0 relative">
      {/* Products Section */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Kasir (POS)</h1>
            <p className="text-sm text-gray-600 mt-1">Scan barcode atau cari produk</p>
          </div>
        </div>

        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="space-y-4">
              <div className="hidden sm:block">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Barcode / SKU
                </label>
                <Input
                  autoFocus
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  onKeyDown={handleBarcodeInput}
                  placeholder="Scan atau ketik SKU lalu tekan Enter..."
                  className="text-lg"
                />
              </div>

              <div className="flex gap-2 sm:gap-4">
                <div className="relative flex-1">
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari produk..."
                  />
                </div>
                <div className="flex gap-1 sm:gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid size={18} />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                  >
                    <List size={18} />
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500">Tidak ada produk</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductSelector
                    key={product.id}
                    product={product}
                    onAdd={(quantity) => {
                      useCartStore.setState((state) => {
                        const existingItem = state.items.find(
                          (i) => i.product_id === product.id
                        )
                        if (existingItem) {
                          return {
                            items: state.items.map((i) =>
                              i.product_id === product.id
                                ? { ...i, quantity: i.quantity + quantity }
                                : i
                            ),
                          }
                        }
                        return {
                          items: [
                            ...state.items,
                            {
                              product_id: product.id,
                              product_name: product.name,
                              quantity,
                              unit_price: product.price,
                              discount_percentage: 0,
                              tax_percentage: taxPercentage,
                            },
                          ],
                        }
                      })
                      toast.success(`${product.name} ditambahkan`)
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      useCartStore.setState((state) => {
                        const existingItem = state.items.find(
                          (i) => i.product_id === product.id
                        )
                        if (existingItem) {
                          return {
                            items: state.items.map((i) =>
                              i.product_id === product.id
                                ? { ...i, quantity: i.quantity + 1 }
                                : i
                            ),
                          }
                        }
                        return {
                          items: [
                            ...state.items,
                            {
                              product_id: product.id,
                              product_name: product.name,
                              quantity: 1,
                              unit_price: product.price,
                              discount_percentage: 0,
                              tax_percentage: taxPercentage,
                            },
                          ],
                        }
                      })
                      toast.success(`${product.name} ditambahkan`)
                    }}
                  >
                    <div className="flex-1 min-w-0 mr-4">
                      <p className="font-medium truncate">{product.name}</p>
                      <p className="text-xs text-gray-600 truncate">{product.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">{formatCurrency(product.price)}</p>
                      <p className="text-xs text-gray-600">Stok: {product.quantity_in_stock}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mobile Cart Floating Button */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <Sheet open={showCartMobile} onOpenChange={setShowCartMobile}>
          <SheetTrigger asChild>
            <Button size="lg" className="rounded-full shadow-xl bg-blue-600 hover:bg-blue-700 px-8 py-6 h-auto">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <CartIcon size={24} />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-blue-600">
                      {cartItemsCount}
                    </span>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-xs opacity-80 leading-none mb-1">Keranjang</p>
                  <p className="font-bold leading-none">{formatCurrency(cartTotal)}</p>
                </div>
              </div>
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="p-0 h-[85vh] rounded-t-xl overflow-hidden flex flex-col">
            <SheetHeader className="p-4 border-b">
              <SheetTitle>Keranjang Belanja</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-auto">
              <CartSummary
                user={user}
                items={items}
                discountPercentage={discountPercentage}
                taxPercentage={taxPercentage}
                onDiscountChange={setDiscount}
                onTaxChange={setTax}
                onRemoveItem={removeItem}
                onUpdateItem={updateItem}
                onClear={clearCart}
                isMobile={true}
                onSuccess={() => setShowCartMobile(false)}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Cart Section */}
      <div className="hidden lg:block">
        <CartSummary
          user={user}
          items={items}
          discountPercentage={discountPercentage}
          taxPercentage={taxPercentage}
          onDiscountChange={setDiscount}
          onTaxChange={setTax}
          onRemoveItem={removeItem}
          onUpdateItem={updateItem}
          onClear={clearCart}
        />
      </div>
    </div>
  )
}
