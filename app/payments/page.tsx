'use client'

import { useState } from 'react'
import { useFinanceData } from '@/lib/store'
import { PaymentCard } from '@/components/payments/payment-card'
import { PaymentForm } from '@/components/payments/payment-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Plus, CreditCard, TrendingUp, TrendingDown, X, Search } from 'lucide-react'
import type { Payment, Category } from '@/lib/types'
import { formatCategory, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/types'

function PaymentsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Skeleton key={i} className="h-64 w-full" />
      ))}
    </div>
  )
}

export default function PaymentsPage() {
  const { payments, isLoaded, addPayment, updatePayment, deletePayment } = useFinanceData()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [editingPayment, setEditingPayment] = useState<Payment | undefined>()
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all')
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(new Set())
  const [searchTitle, setSearchTitle] = useState('')

  const incomePayments = payments.filter(p => p.type === 'income')
  const expensePayments = payments.filter(p => p.type === 'expense')

  // Filter based on type and categories
  const getFilteredPayments = (type: 'all' | 'income' | 'expense') => {
    let filtered = payments

    // Filter by title search
    if (searchTitle.trim()) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTitle.toLowerCase())
      )
    }

    // Filter by type
    if (type === 'income') {
      filtered = filtered.filter(p => p.type === 'income')
    } else if (type === 'expense') {
      filtered = filtered.filter(p => p.type === 'expense')
    }

    // Filter by selected categories
    if (selectedCategories.size > 0) {
      filtered = filtered.filter(p => selectedCategories.has(p.category))
    }

    return filtered
  }

  const filteredPayments = getFilteredPayments(selectedType)
  const defaultType = selectedType === 'income' || selectedType === 'expense' ? selectedType : undefined

  const toggleCategory = (category: Category) => {
    const newSet = new Set(selectedCategories)
    if (newSet.has(category)) {
      newSet.delete(category)
    } else {
      newSet.add(category)
    }
    setSelectedCategories(newSet)
  }

  const clearCategoryFilters = () => {
    setSelectedCategories(new Set())
  }

  // Get available categories for current type filter
  const getAvailableCategories = () => {
    if (selectedType === 'income') {
      return INCOME_CATEGORIES
    } else if (selectedType === 'expense') {
      return EXPENSE_CATEGORIES
    } else {
      return [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]
    }
  }

  const handleSubmit = (data: Omit<Payment, 'id' | 'createdAt'>) => {
    if (editingPayment) {
      updatePayment(editingPayment.id, data)
      toast({
        title: 'Payment updated',
        description: `"${data.title}" has been updated successfully.`,
      })
    } else {
      addPayment(data)
      toast({
        title: 'Payment added',
        description: `"${data.title}" has been added to your ${data.type === 'income' ? 'income' : 'expenses'}.`,
      })
    }
    setEditingPayment(undefined)
  }

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment)
    setShowForm(true)
  }

  const handleDelete = (payment: Payment) => {
    deletePayment(payment.id)
    toast({
      title: 'Payment deleted',
      description: `"${payment.title}" has been removed.`,
      variant: 'destructive',
    })
  }

  const handleOpenChange = (open: boolean) => {
    setShowForm(open)
    if (!open) setEditingPayment(undefined)
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Automatic Payments</h1>
          <p className="text-muted-foreground">
            Manage your recurring income and expenses
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Payment
        </Button>
      </div>

      {!isLoaded ? (
        <PaymentsSkeleton />
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <CreditCard className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium">No payments yet</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            Add your first automatic payment to start tracking your finances.
          </p>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Payment
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search payments by title..."
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              className="pl-10"
            />
          </div>

          <Tabs 
            value={selectedType} 
            onValueChange={(value) => {
              setSelectedType(value as 'all' | 'income' | 'expense')
              setSelectedCategories(new Set())
            }}
            className="space-y-4"
          >
            <TabsList>
              <TabsTrigger value="all" className="gap-2">
                <CreditCard className="h-4 w-4" />
                All ({payments.length})
              </TabsTrigger>
              <TabsTrigger value="income" className="gap-2">
                <TrendingUp className="h-4 w-4" />
                Income ({incomePayments.length})
              </TabsTrigger>
              <TabsTrigger value="expense" className="gap-2">
                <TrendingDown className="h-4 w-4" />
                Expenses ({expensePayments.length})
              </TabsTrigger>
            </TabsList>

            {/* Category Filter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Filter by category</p>
                {selectedCategories.size > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCategoryFilters}
                    className="gap-1 text-xs"
                  >
                    <X className="h-3 w-3" />
                    Clear filters
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {getAvailableCategories().map((category) => (
                  <Badge
                    key={category}
                    variant={selectedCategories.has(category) ? 'default' : 'outline'}
                    className="cursor-pointer transition-colors hover:bg-primary/80"
                    onClick={() => toggleCategory(category)}
                  >
                    {formatCategory(category)}
                  </Badge>
                ))}
              </div>
            </div>

            <TabsContent value="all" className="space-y-4">
              {filteredPayments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                  <CreditCard className="mb-4 h-10 w-10 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    {selectedCategories.size > 0 ? 'No payments match your filters' : 'No payments found'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredPayments.map((payment) => (
                    <PaymentCard
                      key={payment.id}
                      payment={payment}
                      onEdit={() => handleEdit(payment)}
                      onDelete={() => handleDelete(payment)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="income" className="space-y-4">
              {getFilteredPayments('income').length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                  <TrendingUp className="mb-4 h-10 w-10 text-income/50" />
                  <p className="text-sm text-muted-foreground">
                    {selectedCategories.size > 0 ? 'No income payments match your filters' : 'No income payments yet'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {getFilteredPayments('income').map((payment) => (
                    <PaymentCard
                      key={payment.id}
                      payment={payment}
                      onEdit={() => handleEdit(payment)}
                      onDelete={() => handleDelete(payment)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="expense" className="space-y-4">
              {getFilteredPayments('expense').length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                  <TrendingDown className="mb-4 h-10 w-10 text-expense/50" />
                  <p className="text-sm text-muted-foreground">
                    {selectedCategories.size > 0 ? 'No expense payments match your filters' : 'No expense payments yet'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {getFilteredPayments('expense').map((payment) => (
                    <PaymentCard
                      key={payment.id}
                      payment={payment}
                      onEdit={() => handleEdit(payment)}
                      onDelete={() => handleDelete(payment)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      <PaymentForm
        open={showForm}
        onOpenChange={handleOpenChange}
        payment={editingPayment}
        defaultType={editingPayment ? undefined : defaultType}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
