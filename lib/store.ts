'use client'

import { useEffect, useState, useCallback } from 'react'
import type { FinanceData, Payment, Goal, Budget } from './types'

const STORAGE_KEY = 'finance-tracker-data'

const SAMPLE_DATA: FinanceData = {
  payments: [
    {
      id: '1',
      title: 'Monthly Salary',
      amount: 5000,
      type: 'income',
      category: 'salary',
      interval: 'monthly',
      startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Regular monthly salary deposit',
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      title: 'Freelance Work',
      amount: 500,
      type: 'income',
      category: 'freelance',
      interval: 'weekly',
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Weekly freelance gig payments',
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      title: 'Rent',
      amount: 1500,
      type: 'expense',
      category: 'rent',
      interval: 'monthly',
      startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Monthly apartment rent',
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      title: 'Groceries',
      amount: 150,
      type: 'expense',
      category: 'groceries',
      interval: 'weekly',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Weekly grocery shopping',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '5',
      title: 'Streaming Services',
      amount: 45,
      type: 'expense',
      category: 'subscriptions',
      interval: 'monthly',
      startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Netflix, Spotify, etc.',
      createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  goals: [
    {
      id: '1',
      name: 'Emergency Fund',
      targetAmount: 15000,
      contributions: [
        { paymentId: '1', amount: 3000 },
        { paymentId: '2', amount: 1500 },
      ],
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      name: 'New Laptop',
      targetAmount: 2500,
      contributions: [
        { paymentId: '2', amount: 500 },
      ],
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  budgets: [
    {
      id: 'b1',
      category: 'rent',
      limit: 1500,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'b2',
      category: 'groceries',
      limit: 700,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'b3',
      category: 'subscriptions',
      limit: 150,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
}

function migrateGoalData(data: FinanceData): FinanceData {
  // Migrate old contributingPaymentIds structure to new contributions structure
  const migratedGoals = data.goals.map((goal: any) => {
    // If goal already has contributions, it's already migrated
    if (goal.contributions) {
      return goal
    }
    
    // If goal has old contributingPaymentIds, migrate it
    if (goal.contributingPaymentIds) {
      return {
        ...goal,
        contributions: goal.contributingPaymentIds.map((paymentId: string) => ({
          paymentId,
          amount: 0, // Will be set by user
        })),
      }
    }
    
    return goal
  })

  // Migrate payments to add categories if missing
  const migratedPayments = data.payments.map((payment: any) => {
    // If payment already has category, it's already migrated
    if (payment.category) {
      return payment
    }
    
    // Auto-assign category based on type and title for old payments
    let category = payment.type === 'income' ? 'other-income' : 'other-expense'
    const titleLower = payment.title.toLowerCase()
    
    if (titleLower.includes('salary')) category = 'salary'
    else if (titleLower.includes('freelance')) category = 'freelance'
    else if (titleLower.includes('investment')) category = 'investment'
    else if (titleLower.includes('bonus')) category = 'bonus'
    else if (titleLower.includes('rent')) category = 'rent'
    else if (titleLower.includes('utilities') || titleLower.includes('electric') || titleLower.includes('water')) category = 'utilities'
    else if (titleLower.includes('groceries') || titleLower.includes('food')) category = 'groceries'
    else if (titleLower.includes('transport') || titleLower.includes('gas') || titleLower.includes('transit')) category = 'transportation'
    else if (titleLower.includes('entertain') || titleLower.includes('movie') || titleLower.includes('game')) category = 'entertainment'
    else if (titleLower.includes('health') || titleLower.includes('medical') || titleLower.includes('doctor')) category = 'healthcare'
    else if (titleLower.includes('insurance')) category = 'insurance'
    else if (titleLower.includes('restaurant') || titleLower.includes('dining') || titleLower.includes('lunch') || titleLower.includes('dinner')) category = 'dining'
    else if (titleLower.includes('shopping') || titleLower.includes('amazon') || titleLower.includes('clothes')) category = 'shopping'
    else if (titleLower.includes('streaming') || titleLower.includes('subscription') || titleLower.includes('netflix') || titleLower.includes('spotify')) category = 'subscriptions'
    else if (titleLower.includes('education') || titleLower.includes('course') || titleLower.includes('school')) category = 'education'
    
    return { ...payment, category }
  })

  // Ensure budgets array exists
  const budgets = data.budgets || []
  
  return { payments: migratedPayments, goals: migratedGoals, budgets }
}

function loadData(): FinanceData {
  if (typeof window === 'undefined') {
    return { payments: [], goals: [], budgets: [] }
  }
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    // First load - use sample data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DATA))
    return SAMPLE_DATA
  }
  
  try {
    const parsed = JSON.parse(stored)
    const migrated = migrateGoalData(parsed)
    // Save migrated data back to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
    return migrated
  } catch {
    return { payments: [], goals: [], budgets: [] }
  }
}

function saveData(data: FinanceData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useFinanceData() {
  const [data, setData] = useState<FinanceData>({ payments: [], goals: [], budgets: [] })
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setData(loadData())
    setIsLoaded(true)
  }, [])

  const updateData = useCallback((newData: FinanceData) => {
    setData(newData)
    saveData(newData)
  }, [])

  // Payment operations
  const addPayment = useCallback((payment: Omit<Payment, 'id' | 'createdAt'>) => {
    const newPayment: Payment = {
      ...payment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const newData = { ...data, payments: [...data.payments, newPayment] }
    updateData(newData)
    return newPayment
  }, [data, updateData])

  const updatePayment = useCallback((id: string, updates: Partial<Omit<Payment, 'id' | 'createdAt'>>) => {
    const newPayments = data.payments.map(p =>
      p.id === id ? { ...p, ...updates } : p
    )
    updateData({ ...data, payments: newPayments })
  }, [data, updateData])

  const deletePayment = useCallback((id: string) => {
    const newPayments = data.payments.filter(p => p.id !== id)
    // Also remove from goals
    const newGoals = data.goals.map(g => ({
      ...g,
      contributions: g.contributions.filter(c => c.paymentId !== id),
    }))
    updateData({ payments: newPayments, goals: newGoals, budgets: data.budgets || [] })
  }, [data, updateData])

  // Goal operations
  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt'>) => {
    const newGoal: Goal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const newData = { ...data, goals: [...data.goals, newGoal] }
    updateData(newData)
    return newGoal
  }, [data, updateData])

  const updateGoal = useCallback((id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt'>>) => {
    const newGoals = data.goals.map(g =>
      g.id === id ? { ...g, ...updates } : g
    )
    updateData({ ...data, goals: newGoals })
  }, [data, updateData])

  const deleteGoal = useCallback((id: string) => {
    const newGoals = data.goals.filter(g => g.id !== id)
    updateData({ ...data, goals: newGoals })
  }, [data, updateData])

  // Export/Import
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `finance-tracker-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [data])

  const importData = useCallback((jsonString: string) => {
    try {
      const imported = JSON.parse(jsonString) as FinanceData
      if (imported.payments && imported.goals) {
        updateData(imported)
        return true
      }
      return false
    } catch {
      return false
    }
  }, [updateData])

  const resetToSampleData = useCallback(() => {
    updateData(SAMPLE_DATA)
  }, [updateData])

  // Budget operations
  const addBudget = useCallback((budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newBudget: Budget = {
      ...budget,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const newData = { ...data, budgets: [...data.budgets, newBudget] }
    updateData(newData)
    return newBudget
  }, [data, updateData])

  const updateBudget = useCallback((id: string, updates: Partial<Omit<Budget, 'id' | 'createdAt'>>) => {
    const newBudgets = data.budgets.map(b =>
      b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
    )
    updateData({ ...data, budgets: newBudgets })
  }, [data, updateData])

  const deleteBudget = useCallback((id: string) => {
    const newBudgets = data.budgets.filter(b => b.id !== id)
    updateData({ ...data, budgets: newBudgets })
  }, [data, updateData])

  return {
    data,
    isLoaded,
    payments: data.payments,
    goals: data.goals,
    budgets: data.budgets,
    addPayment,
    updatePayment,
    deletePayment,
    addGoal,
    updateGoal,
    deleteGoal,
    addBudget,
    updateBudget,
    deleteBudget,
    exportData,
    importData,
    resetToSampleData,
  }
}
