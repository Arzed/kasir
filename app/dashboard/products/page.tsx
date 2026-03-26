import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/auth'
import ProductsList from '@/components/products/products-list'

export default async function ProductsPage() {
  const { profile: user, supabase } = await getServerUser()

  if (!user) {
    redirect('/auth')
  }

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('store_id', user.id)

  // Fetch products
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Produk</h1>
          <p className="text-gray-600 mt-1">Kelola katalog produk Anda</p>
        </div>
      </div>

      <ProductsList 
        initialProducts={products || []} 
        initialCategories={categories || []} 
        user={user}
      />
    </div>
  )
}
