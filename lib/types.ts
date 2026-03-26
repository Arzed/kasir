export type UserRole = 'admin' | 'cashier'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  store_name?: string
  phone?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  store_id: string
  name: string
  description?: string
  icon?: string
  color: string
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  store_id: string
  category_id: string
  sku: string
  name: string
  description?: string
  price: number
  cost_price?: number
  quantity_in_stock: number
  low_stock_threshold: number
  image_url?: string
  barcode?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CartItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  discount_percentage: number
  tax_percentage: number
}

export interface Transaction {
  id: string
  store_id: string
  cashier_id: string
  transaction_number: string
  subtotal: number
  discount_amount: number
  discount_percentage: number
  tax_amount: number
  tax_percentage: number
  total: number
  payment_method: 'cash' | 'card' | 'digital_wallet' | 'check'
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
  items_count: number
  notes?: string
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  created_at: string
  updated_at: string
}

export interface TransactionItem {
  id: string
  transaction_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
  discount_percentage: number
  discount_amount: number
  tax_percentage: number
  tax_amount: number
  total: number
  created_at: string
}
