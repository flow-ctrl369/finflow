'use client'

import { useEffect, useState, useCallback } from 'react'
import type { FinanceData, Payment, Goal } from './types'

const STORAGE_KEY = 'finance-tracker-data'

const SAMPLE_DATA: FinanceData = {
  payments: [
    {
      id: '1',
      title: 'Monthly Salary',
      amount: 5000,
      type: 'income',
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
      contributingPaymentIds: ['1', '2'],
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      name: 'New Laptop',
      targetAmount: 2500,
      contributingPaymentIds: ['2'],
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
}

function loadData(): FinanceData {
  if (typeof window === 'undefined') {
    return { payments: [], goals: [] }
  }
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    // First load - use sample data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DATA))
    return SAMPLE_DATA
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return { payments: [], goals: [] }
  }
}

function saveData(data: FinanceData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useFinanceData() {
  const [data, setData] = useState<FinanceData>({ payments: [], goals: [] })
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
      contributingPaymentIds: g.contributingPaymentIds.filter(pid => pid !== id),
    }))
    updateData({ payments: newPayments, goals: newGoals })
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

  return {
    data,
    isLoaded,
    payments: data.payments,
    goals: data.goals,
    addPayment,
    updatePayment,
    deletePayment,
    addGoal,
    updateGoal,
    deleteGoal,
    exportData,
    importData,
    resetToSampleData,
  }
}
