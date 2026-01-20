'use client'

import React from "react"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Goal, Payment } from '@/lib/types'
import { formatCurrency, formatInterval } from '@/lib/types'
import { TrendingUp } from 'lucide-react'

interface GoalFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: Goal
  payments: Payment[]
  onSubmit: (data: Omit<Goal, 'id' | 'createdAt'>) => void
}

export function GoalForm({ open, onOpenChange, goal, payments, onSubmit }: GoalFormProps) {
  const [name, setName] = useState(goal?.name ?? '')
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount?.toString() ?? '')
  const [selectedPayments, setSelectedPayments] = useState<string[]>(
    goal?.contributingPaymentIds ?? []
  )

  const incomePayments = payments.filter(p => p.type === 'income')

  // Reset form when goal changes
  useEffect(() => {
    if (goal) {
      setName(goal.name)
      setTargetAmount(goal.targetAmount.toString())
      setSelectedPayments(goal.contributingPaymentIds)
    } else {
      setName('')
      setTargetAmount('')
      setSelectedPayments([])
    }
  }, [goal, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim() || !targetAmount || Number.parseFloat(targetAmount) <= 0) return

    onSubmit({
      name: name.trim(),
      targetAmount: Number.parseFloat(targetAmount),
      contributingPaymentIds: selectedPayments,
    })

    // Reset form
    if (!goal) {
      setName('')
      setTargetAmount('')
      setSelectedPayments([])
    }
    
    onOpenChange(false)
  }

  const togglePayment = (paymentId: string) => {
    setSelectedPayments(prev =>
      prev.includes(paymentId)
        ? prev.filter(id => id !== paymentId)
        : [...prev, paymentId]
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{goal ? 'Edit Goal' : 'Create Goal'}</DialogTitle>
            <DialogDescription>
              {goal 
                ? 'Update your savings goal details.'
                : 'Set a savings target and select which income payments will contribute to it.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Goal Name</Label>
              <Input
                id="name"
                placeholder="e.g., Emergency Fund"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="targetAmount">Target Amount ($)</Label>
              <Input
                id="targetAmount"
                type="number"
                placeholder="10000"
                min="1"
                step="0.01"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label>Contributing Income Payments</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Select which income sources will contribute to this goal
              </p>
              
              {incomePayments.length === 0 ? (
                <div className="rounded-lg border border-dashed p-4 text-center">
                  <TrendingUp className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No income payments available. Add income payments first.
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[200px] rounded-md border p-4">
                  <div className="space-y-3">
                    {incomePayments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center space-x-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                      >
                        <Checkbox
                          id={`payment-${payment.id}`}
                          checked={selectedPayments.includes(payment.id)}
                          onCheckedChange={() => togglePayment(payment.id)}
                        />
                        <label
                          htmlFor={`payment-${payment.id}`}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{payment.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatInterval(payment.interval)}
                              </p>
                            </div>
                            <span className="font-medium text-income">
                              {formatCurrency(payment.amount)}
                            </span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{goal ? 'Save Changes' : 'Create Goal'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
