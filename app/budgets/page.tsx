'use client'

import { useState } from 'react'
import { useFinanceData } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { BudgetCard } from '@/components/budgets/budget-card'
import { BudgetForm } from '@/components/budgets/budget-form'
import { Plus } from 'lucide-react'
import type { Budget } from '@/lib/types'

export default function BudgetsPage() {
  const { budgets, payments, addBudget, updateBudget, deleteBudget } = useFinanceData()
  const [formOpen, setFormOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>()

  const handleAddBudget = (data: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => {
    addBudget(data)
    setFormOpen(false)
  }

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget)
    setFormOpen(true)
  }

  const handleSaveEdit = (data: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingBudget) {
      updateBudget(editingBudget.id, data)
      setEditingBudget(undefined)
      setFormOpen(false)
    }
  }

  const handleDeleteBudget = (id: string) => {
    deleteBudget(id)
  }

  const existingCategories = budgets.map(b => b.category)

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
          <p className="text-muted-foreground">
            Set and track monthly spending limits by category
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-lg font-semibold">No budgets yet</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Create your first budget to start tracking spending limits
          </p>
          <Button onClick={() => setFormOpen(true)} className="mt-4 gap-2">
            <Plus className="h-4 w-4" />
            Create Budget
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              payments={payments}
              onEdit={() => handleEditBudget(budget)}
              onDelete={() => handleDeleteBudget(budget.id)}
            />
          ))}
        </div>
      )}

      <BudgetForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingBudget(undefined)
        }}
        budget={editingBudget}
        existingCategories={existingCategories}
        onSubmit={editingBudget ? handleSaveEdit : handleAddBudget}
      />
    </div>
  )
}
