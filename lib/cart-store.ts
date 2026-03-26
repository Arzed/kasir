import { create } from 'zustand'
import { CartItem } from './types'

interface CartStore {
  items: CartItem[]
  discountPercentage: number
  taxPercentage: number
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateItem: (productId: string, item: Partial<CartItem>) => void
  setDiscount: (percentage: number) => void
  setTax: (percentage: number) => void
  clearCart: () => void
  getSubtotal: () => number
  getDiscountAmount: () => number
  getTaxAmount: () => number
  getTotal: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  discountPercentage: 0,
  taxPercentage: 0,

  addItem: (item) =>
    set((state) => {
      const existingItem = state.items.find((i) => i.product_id === item.product_id)
      if (existingItem) {
        return {
          items: state.items.map((i) =>
            i.product_id === item.product_id
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          ),
        }
      }
      return { items: [...state.items, item] }
    }),

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.product_id !== productId),
    })),

  updateItem: (productId, updates) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.product_id === productId ? { ...i, ...updates } : i
      ),
    })),

  setDiscount: (percentage) => set({ discountPercentage: percentage }),

  setTax: (percentage) => set({ taxPercentage: percentage }),

  clearCart: () =>
    set({
      items: [],
      discountPercentage: 0,
      taxPercentage: 0,
    }),

  getSubtotal: () => {
    const state = get()
    return state.items.reduce((total, item) => {
      const itemSubtotal = item.quantity * item.unit_price
      const itemDiscount = itemSubtotal * (item.discount_percentage / 100)
      return total + (itemSubtotal - itemDiscount)
    }, 0)
  },

  getDiscountAmount: () => {
    const state = get()
    const subtotal = state.getSubtotal()
    return subtotal * (state.discountPercentage / 100)
  },

  getTaxAmount: () => {
    const state = get()
    const subtotal = state.getSubtotal()
    const discountAmount = state.getDiscountAmount()
    const taxableAmount = subtotal - discountAmount
    return taxableAmount * (state.taxPercentage / 100)
  },

  getTotal: () => {
    const state = get()
    const subtotal = state.getSubtotal()
    const discountAmount = state.getDiscountAmount()
    const taxAmount = state.getTaxAmount()
    return subtotal - discountAmount + taxAmount
  },
}))
