'use client'

import { useState } from 'react'
import { Product, Category, User } from '@/lib/types'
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
import { Plus, Edit2, Trash2, Search, Settings } from 'lucide-react'
import { toast } from 'sonner'
import ProductDialog from '@/components/products/product-dialog'
import CategoryDialog from '@/components/products/category-dialog'
import { supabase } from '@/lib/supabase-client'

import { formatCurrency } from '@/lib/utils'

interface ProductsListProps {
  initialProducts: Product[]
  initialCategories: Category[]
  user: User
}

export default function ProductsList({ initialProducts, initialCategories, user }: ProductsListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showProductDialog, setShowProductDialog] = useState(false)
  const [showCategoryDialog, setShowCategoryDialog] = useState(false)

  const fetchData = async () => {
    try {
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', user.id)
        .order('created_at', { ascending: false })

      setProducts(productsData || [])
    } catch (error) {
      toast.error('Gagal memuat ulang produk')
    }
  }

  const fetchCategories = async () => {
    try {
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*')
        .eq('store_id', user.id)
        .order('name', { ascending: true })

      setCategories(categoriesData || [])
    } catch (error) {
      toast.error('Gagal memuat ulang kategori')
    }
  }

  const handleDelete = async (productId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) return

    try {
      const { error } = await supabase.from('products').delete().eq('id', productId)
      if (error) throw error
      setProducts(products.filter((p) => p.id !== productId))
      toast.success('Produk berhasil dihapus')
    } catch (error) {
      toast.error('Gagal menghapus produk')
    }
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Tanpa Kategori'
  }

  return (
    <>
      <div className="flex justify-end gap-2 mb-4">
        <Button
          onClick={() => setShowCategoryDialog(true)}
          variant="outline"
          className="border-blue-600 text-blue-600 hover:bg-blue-50"
        >
          <Settings size={16} className="mr-2" />
          Kelola Kategori
        </Button>
        <Button
          onClick={() => {
            setSelectedProduct(null)
            setShowProductDialog(true)
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus size={16} className="mr-2" />
          Tambah Produk
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Cari berdasarkan nama atau SKU..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Produk tidak ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[100px]">SKU</TableHead>
                    <TableHead className="min-w-[150px]">Nama</TableHead>
                    <TableHead className="hidden md:table-cell">Kategori</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-xs sm:text-sm">{product.sku}</TableCell>
                      <TableCell className="font-medium text-sm sm:text-base">
                        {product.name}
                        <div className="md:hidden text-xs text-gray-500 mt-1">
                          {getCategoryName(product.category_id)}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{getCategoryName(product.category_id)}</TableCell>
                      <TableCell className="text-sm sm:text-base">{formatCurrency(product.price)}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium ${
                            product.quantity_in_stock > product.low_stock_threshold
                              ? 'bg-green-100 text-green-700'
                              : 'bg-orange-100 text-orange-700'
                          }`}
                        >
                          {product.quantity_in_stock}
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {product.is_active ? (
                          <span className="text-green-600 font-medium text-sm">Aktif</span>
                        ) : (
                          <span className="text-red-600 font-medium text-sm">Nonaktif</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 sm:gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setSelectedProduct(product)
                              setShowProductDialog(true)
                            }}
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 size={14} className="text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ProductDialog
        open={showProductDialog}
        onOpenChange={setShowProductDialog}
        product={selectedProduct}
        categories={categories}
        user={user}
        onSuccess={() => {
          setShowProductDialog(false)
          fetchData()
        }}
      />

      <CategoryDialog
        open={showCategoryDialog}
        onOpenChange={setShowCategoryDialog}
        user={user}
        onSuccess={() => {
          fetchCategories()
          fetchData() // Refresh products in case some categories were deleted
        }}
      />
    </>
  )
}
