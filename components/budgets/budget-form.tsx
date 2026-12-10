'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Budget, Category } from '@/lib/types'
import { formatCategory, EXPENSE_CATEGORIES } from '@/lib/types'

interface BudgetFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  budget?: Budget
  existingCategories: Category[]
  onSubmit: (data: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export function BudgetForm({ 
  open, 
  onOpenChange, 
  budget, 
  existingCategories,
  onSubmit 
}: BudgetFormProps) {
  const [category, setCategory] = useState<Category>(budget?.category ?? 'groceries')
  const [limit, setLimit] = useState(budget?.limit?.toString() ?? '')

  // Filter out categories that already have budgets
  const availableCategories = EXPENSE_CATEGORIES.filter(
    cat => !existingCategories.includes(cat) || (budget && budget.category === cat)
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!limit || Number.parseFloat(limit) <= 0) return

    onSubmit({
      category,
      limit: Number.parseFloat(limit),
    })

    // Reset form
    if (!budget) {
      setCategory('groceries')
      setLimit('')
    }

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{budget ? 'Edit Budget' : 'Create Budget'}</DialogTitle>
            <DialogDescription>
              {budget
                ? 'Update your budget limit for this category.'
                : 'Set a monthly budget limit for a spending category.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select 
                value={category} 
                onValueChange={(v) => setCategory(v as Category)}
                disabled={!!budget}
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {formatCategory(cat)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="limit">Monthly Limit ($)</Label>
              <Input
                id="limit"
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{budget ? 'Save Changes' : 'Create Budget'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
