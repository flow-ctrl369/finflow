'use client'

import { useState } from 'react'
import { useFinanceData } from '@/lib/store'
import { PaymentCard } from '@/components/payments/payment-card'
import { PaymentForm } from '@/components/payments/payment-form'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Plus, CreditCard, TrendingUp, TrendingDown } from 'lucide-react'
import type { Payment } from '@/lib/types'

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

  const incomePayments = payments.filter(p => p.type === 'income')
  const expensePayments = payments.filter(p => p.type === 'expense')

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
        <Tabs defaultValue="all" className="space-y-6">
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

          <TabsContent value="all" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {payments.map((payment) => (
                <PaymentCard
                  key={payment.id}
                  payment={payment}
                  onEdit={() => handleEdit(payment)}
                  onDelete={() => handleDelete(payment)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="income" className="space-y-4">
            {incomePayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <TrendingUp className="mb-4 h-10 w-10 text-income/50" />
                <p className="text-sm text-muted-foreground">No income payments yet</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {incomePayments.map((payment) => (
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
            {expensePayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <TrendingDown className="mb-4 h-10 w-10 text-expense/50" />
                <p className="text-sm text-muted-foreground">No expense payments yet</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {expensePayments.map((payment) => (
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
      )}

      <PaymentForm
        open={showForm}
        onOpenChange={handleOpenChange}
        payment={editingPayment}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
