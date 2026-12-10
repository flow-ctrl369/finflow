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
import type { Goal, Payment, GoalContribution } from '@/lib/types'
import { formatCurrency, formatInterval, calculateAccumulatedAmount } from '@/lib/types'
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
  const [startDate, setStartDate] = useState(
    goal?.startDate ?? new Date().toISOString().slice(0, 10)
  )
  const [contributions, setContributions] = useState<GoalContribution[]>(
    goal?.contributions ?? []
  )

  const incomePayments = payments.filter(p => p.type === 'income')

  // Reset form when goal changes
  useEffect(() => {
    if (goal) {
      setName(goal.name)
      setTargetAmount(goal.targetAmount.toString())
      setStartDate(goal.startDate)
      setContributions(goal.contributions)
    } else {
      setName('')
      setTargetAmount('')
      setStartDate(new Date().toISOString().slice(0, 10))
      setContributions([])
    }
  }, [goal, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim() || !targetAmount || Number.parseFloat(targetAmount) <= 0 || !startDate) return

    onSubmit({
      name: name.trim(),
      targetAmount: Number.parseFloat(targetAmount),
      startDate,
      contributions,
    })

    // Reset form
    if (!goal) {
      setName('')
      setTargetAmount('')
      setStartDate(new Date().toISOString().slice(0, 10))
      setContributions([])
    }
    
    onOpenChange(false)
  }

  const togglePayment = (paymentId: string) => {
    setContributions(prev => {
      const exists = prev.find(c => c.paymentId === paymentId)
      if (exists) {
        return prev.filter(c => c.paymentId !== paymentId)
      } else {
        // Default to accumulated amount as the contribution limit
        const payment = incomePayments.find(p => p.id === paymentId)
        const defaultAmount = payment ? calculateAccumulatedAmount(payment) : 0
        return [...prev, { paymentId, amount: defaultAmount }]
      }
    })
  }

  const updateContributionAmount = (paymentId: string, amount: string) => {
    const numAmount = Number.parseFloat(amount)
    if (numAmount >= 0) {
      setContributions(prev =>
        prev.map(c =>
          c.paymentId === paymentId ? { ...c, amount: numAmount } : c
        )
      )
    }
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
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
              <p className="text-sm text-muted-foreground">
                Select when contributions toward this goal began.
              </p>
            </div>

            <div className="grid gap-2">
              <Label>Contributing Income Payments</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Select income sources and set how much from each to contribute
              </p>
              
              {incomePayments.length === 0 ? (
                <div className="rounded-lg border border-dashed p-4 text-center">
                  <TrendingUp className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No income payments available. Add income payments first.
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[300px] rounded-md border p-4">
                  <div className="space-y-4">
                    {incomePayments.map((payment) => {
                      const contribution = contributions.find(c => c.paymentId === payment.id)
                      const accumulated = calculateAccumulatedAmount(payment)
                      const isSelected = !!contribution
                      
                      return (
                        <div
                          key={payment.id}
                          className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-3 mb-3">
                            <Checkbox
                              id={`payment-${payment.id}`}
                              checked={isSelected}
                              onCheckedChange={() => togglePayment(payment.id)}
                            />
                            <label
                              htmlFor={`payment-${payment.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div>
                                <p className="font-medium">{payment.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {formatInterval(payment.interval)} · {formatCurrency(payment.amount)}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Available: {formatCurrency(accumulated)}
                                </p>
                              </div>
                            </label>
                          </div>
                          
                          {isSelected && (
                            <div className="ml-6 mb-2">
                              <Label htmlFor={`amount-${payment.id}`} className="text-xs">
                                Contribution Amount ($)
                              </Label>
                              <Input
                                id={`amount-${payment.id}`}
                                type="number"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                max={accumulated}
                                value={contribution.amount}
                                onChange={(e) => updateContributionAmount(payment.id, e.target.value)}
                                className="mt-1"
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                Max: {formatCurrency(accumulated)}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })}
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
