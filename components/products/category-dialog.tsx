'use client'

import { useState, useEffect } from 'react'
import { Category, User } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { supabase } from '@/lib/supabase-client'
import { toast } from 'sonner'

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User
  onSuccess: () => void
}

export default function CategoryDialog({
  open,
  onOpenChange,
  user,
  onSuccess,
}: CategoryDialogProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  useEffect(() => {
    if (open) {
      fetchCategories()
    }
  }, [open])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('store_id', user.id)
        .order('name', { ascending: true })

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      toast.error('Gagal memuat kategori')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return

    try {
      setLoading(true)
      if (editingId) {
        const { error } = await supabase
          .from('categories')
          .update({
            name: formData.name,
            description: formData.description,
          })
          .eq('id', editingId)

        if (error) throw error
        toast.success('Kategori berhasil diperbarui')
      } else {
        const { error } = await supabase.from('categories').insert({
          store_id: user.id,
          name: formData.name,
          description: formData.description,
        })

        if (error) throw error
        toast.success('Kategori berhasil ditambahkan')
      }

      setFormData({ name: '', description: '' })
      setEditingId(null)
      fetchCategories()
      onSuccess()
    } catch (error: any) {
      if (error.code === '23505') {
        toast.error('Nama kategori sudah ada')
      } else {
        toast.error('Gagal menyimpan kategori')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category: Category) => {
    setEditingId(category.id)
    setFormData({
      name: category.name,
      description: category.description || '',
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kategori ini? Produk dengan kategori ini akan diset ke "Tanpa Kategori".')) return

    try {
      setLoading(true)
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
      toast.success('Kategori berhasil dihapus')
      fetchCategories()
      onSuccess()
    } catch (error) {
      toast.error('Gagal menghapus kategori')
    } finally {
      setLoading(false)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setFormData({ name: '', description: '' })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Kelola Kategori</DialogTitle>
          <DialogDescription>
            Tambah atau perbarui kategori produk Anda
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="flex gap-2">
            <div className="flex-1 space-y-2">
              <Input
                placeholder="Nama Kategori (contoh: Minuman)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <Input
                placeholder="Deskripsi (Opsional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2 justify-start">
              <Button type="submit" disabled={loading} size="icon">
                {editingId ? <Save size={18} /> : <Plus size={18} />}
              </Button>
              {editingId && (
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={cancelEdit}
                >
                  <X size={18} />
                </Button>
              )}
            </div>
          </div>
        </form>

        <div className="max-h-[300px] overflow-y-auto space-y-2">
          {loading && categories.length === 0 ? (
            <p className="text-center py-4 text-gray-500">Memuat...</p>
          ) : categories.length === 0 ? (
            <p className="text-center py-4 text-gray-500">Belum ada kategori</p>
          ) : (
            categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium">{category.name}</p>
                  {category.description && (
                    <p className="text-xs text-gray-500">{category.description}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(category)}
                    className="h-8 w-8 text-blue-600"
                  >
                    <Edit2 size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(category.id)}
                    className="h-8 w-8 text-red-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
