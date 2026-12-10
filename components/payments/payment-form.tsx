'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import type { Payment, PaymentType, Interval, Category } from '@/lib/types'
import { formatCategory, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/types'

interface PaymentFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment?: Payment
  defaultType?: PaymentType
  onSubmit: (data: Omit<Payment, 'id' | 'createdAt'>) => void
}

export function PaymentForm({ open, onOpenChange, payment, defaultType, onSubmit }: PaymentFormProps) {
  const [title, setTitle] = useState(payment?.title ?? '')
  const [amount, setAmount] = useState(payment?.amount?.toString() ?? '')
  const [type, setType] = useState<PaymentType>(payment?.type ?? defaultType ?? 'income')
  const [category, setCategory] = useState<Category>(
    payment?.category ??
      (defaultType === 'expense'
        ? EXPENSE_CATEGORIES[0]
        : INCOME_CATEGORIES[0])
  )
  const [interval, setInterval] = useState<Interval>(payment?.interval ?? 'monthly')
  const [startDate, setStartDate] = useState(
    payment?.startDate 
      ? new Date(payment.startDate).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0]
  )
  const [description, setDescription] = useState(payment?.description ?? '')

  React.useEffect(() => {
    if (payment) {
      setTitle(payment.title)
      setAmount(payment.amount.toString())
      setType(payment.type)
      setCategory(payment.category)
      setInterval(payment.interval)
      setStartDate(new Date(payment.startDate).toISOString().split('T')[0])
      setDescription(payment.description ?? '')
      return
    }

    if (defaultType) {
      setType(defaultType)
      setCategory(defaultType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0])
    }
  }, [payment, defaultType])

  const handleTypeChange = (newType: PaymentType) => {
    setType(newType)
    // Auto-select first category of new type
    const categories = newType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
    setCategory(categories[0])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || !amount || Number.parseFloat(amount) <= 0) return

    onSubmit({
      title: title.trim(),
      amount: Number.parseFloat(amount),
      type,
      category,
      interval,
      startDate: new Date(startDate).toISOString(),
      description: description.trim() || undefined,
    })

    // Reset form
    if (!payment) {
      setTitle('')
      setAmount('')
      setType('income')
      setCategory('salary')
      setInterval('monthly')
      setStartDate(new Date().toISOString().split('T')[0])
      setDescription('')
    }
    
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{payment ? 'Edit Payment' : 'Add Payment'}</DialogTitle>
            <DialogDescription>
              {payment 
                ? 'Update the details of this automatic payment.'
                : 'Create a new automatic payment to track income or expenses.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Monthly Salary"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="amount">Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Select value={type} onValueChange={(v) => handleTypeChange(v as PaymentType)}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-income" />
                        Income
                      </span>
                    </SelectItem>
                    <SelectItem value="expense">
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-expense" />
                        Expense
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {formatCategory(cat)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="interval">Interval</Label>
                <Select value={interval} onValueChange={(v) => setInterval(v as Interval)}>
                  <SelectTrigger id="interval">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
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
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                placeholder="Add notes about this payment..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{payment ? 'Save Changes' : 'Add Payment'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
