export type PaymentType = 'income' | 'expense'
export type Interval = 'daily' | 'weekly' | 'monthly' | 'yearly'
export type Category = 
  // Income categories
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'bonus'
  | 'other-income'
  // Expense categories
  | 'rent'
  | 'utilities'
  | 'groceries'
  | 'transportation'
  | 'entertainment'
  | 'healthcare'
  | 'insurance'
  | 'dining'
  | 'shopping'
  | 'subscriptions'
  | 'education'
  | 'other-expense'

export const INCOME_CATEGORIES: Category[] = ['salary', 'freelance', 'investment', 'bonus', 'other-income']
export const EXPENSE_CATEGORIES: Category[] = [
  'rent',
  'utilities',
  'groceries',
  'transportation',
  'entertainment',
  'healthcare',
  'insurance',
  'dining',
  'shopping',
  'subscriptions',
  'education',
  'other-expense',
]

export interface Payment {
  id: string
  title: string
  amount: number
  type: PaymentType
  category: Category
  interval: Interval
  startDate: string // ISO date string
  description?: string
  createdAt: string
}

export interface GoalContribution {
  paymentId: string
  amount: number
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  contributions: GoalContribution[]
  startDate: string
  createdAt: string
}

export interface Budget {
  id: string
  category: Category
  limit: number // Monthly limit
  createdAt: string
  updatedAt: string
}

export interface FinanceData {
  payments: Payment[]
  goals: Goal[]
  budgets: Budget[]
}

// Interval in milliseconds
export const INTERVAL_MS: Record<Interval, number> = {
  daily: 24 * 60 * 60 * 1000,
  weekly: 7 * 24 * 60 * 60 * 1000,
  monthly: 30 * 24 * 60 * 60 * 1000, // Approximate
  yearly: 365 * 24 * 60 * 60 * 1000,
}

// Convert any interval to daily rate
export const INTERVAL_TO_DAILY_RATE: Record<Interval, number> = {
  daily: 1,
  weekly: 1 / 7,
  monthly: 1 / 30,
  yearly: 1 / 365,
}

export function calculateIntervalsElapsed(startDate: string, interval: Interval): number {
  const start = new Date(startDate).getTime()
  const now = Date.now()
  const elapsed = now - start
  if (elapsed < 0) return 0
  return Math.floor(elapsed / INTERVAL_MS[interval])
}

export function calculateAccumulatedAmount(payment: Payment): number {
  const intervals = calculateIntervalsElapsed(payment.startDate, payment.interval)
  return payment.amount * intervals
}

export function calculateDailyRate(payment: Payment): number {
  return payment.amount * INTERVAL_TO_DAILY_RATE[payment.interval]
}

export function calculateNextOccurrence(payment: Payment): Date {
  const intervals = calculateIntervalsElapsed(payment.startDate, payment.interval)
  const nextIntervalMs = (intervals + 1) * INTERVAL_MS[payment.interval]
  return new Date(new Date(payment.startDate).getTime() + nextIntervalMs)
}

export function calculateGoalProgress(goal: Goal, payments: Payment[]): number {
  if (!goal.contributions || goal.contributions.length === 0) {
    return 0
  }
  
  return goal.contributions.reduce((sum, contrib) => {
    const payment = payments.find(p => p.id === contrib.paymentId)
    if (!payment) return sum
    const accumulated = calculateAccumulatedAmount(payment)
    return sum + Math.min(accumulated, contrib.amount)
  }, 0)
}

export function calculateTimeToComplete(
  goal: Goal,
  payments: Payment[]
): { days: number; date: Date } | null {
  const current = calculateGoalProgress(goal, payments)
  const remaining = goal.targetAmount - current

  if (remaining <= 0) {
    return { days: 0, date: new Date() }
  }

  if (!goal.contributions || goal.contributions.length === 0) {
    return null
  }

  const totalDailyRate = goal.contributions.reduce((sum, contrib) => {
    const payment = payments.find(p => p.id === contrib.paymentId)
    return payment ? sum + calculateDailyRate(payment) : sum
  }, 0)

  if (totalDailyRate <= 0) return null

  const daysToComplete = Math.ceil(remaining / totalDailyRate)
  const completionDate = new Date()
  completionDate.setDate(completionDate.getDate() + daysToComplete)

  return { days: daysToComplete, date: completionDate }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatInterval(interval: Interval): string {
  return interval.charAt(0).toUpperCase() + interval.slice(1)
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function calculateDaysInProgress(startDate: string): number {
  const start = new Date(startDate).getTime()
  const now = Date.now()
  const elapsed = now - start
  if (elapsed < 0) return 0
  return Math.floor(elapsed / (24 * 60 * 60 * 1000))
}

export type GoalStatus = 'new' | 'active' | 'completed'

export function calculateGoalStatus(goal: Goal, payments: Payment[]): GoalStatus {
  const daysInProgress = calculateDaysInProgress(goal.startDate)
  const progress = calculateGoalProgress(goal, payments)
  const isComplete = progress >= goal.targetAmount

  if (isComplete) return 'completed'
  if (daysInProgress < 7) return 'new'
  return 'active'
}

export function getGoalStatusColor(status: GoalStatus): string {
  switch (status) {
    case 'new':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
    case 'completed':
      return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
    case 'active':
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200'
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200'
  }
}

export function formatGoalStatus(status: GoalStatus): string {
  const labels: Record<GoalStatus, string> = {
    new: 'New',
    active: 'Active',
    completed: 'Completed',
  }
  return labels[status]
}

export function formatTimeRemaining(days: number): string {
  if (days === 0) return 'Complete!'
  if (days < 7) return `${days} day${days === 1 ? '' : 's'}`
  if (days < 30) {
    const weeks = Math.ceil(days / 7)
    return `${weeks} week${weeks === 1 ? '' : 's'}`
  }
  if (days < 365) {
    const months = Math.ceil(days / 30)
    return `${months} month${months === 1 ? '' : 's'}`
  }
  const years = Math.ceil(days / 365)
  return `${years} year${years === 1 ? '' : 's'}`
}

export function formatCategory(category: Category): string {
  const labels: Record<Category, string> = {
    // Income
    salary: 'Salary',
    freelance: 'Freelance',
    investment: 'Investment',
    bonus: 'Bonus',
    'other-income': 'Other Income',
    // Expense
    rent: 'Rent',
    utilities: 'Utilities',
    groceries: 'Groceries',
    transportation: 'Transportation',
    entertainment: 'Entertainment',
    healthcare: 'Healthcare',
    insurance: 'Insurance',
    dining: 'Dining',
    shopping: 'Shopping',
    subscriptions: 'Subscriptions',
    education: 'Education',
    'other-expense': 'Other Expense',
  }
  return labels[category]
}

export function calculateCategorySpending(category: Category, payments: Payment[]): number {
  const dailyRate = payments
    .filter(p => p.type === 'expense' && p.category === category)
    .reduce((sum, p) => sum + calculateDailyRate(p), 0)
  return dailyRate * 30 // Monthly
}

export function calculateBudgetUsage(budget: Budget, payments: Payment[]): {
  spent: number
  limit: number
  percentage: number
  isOverBudget: boolean
} {
  const spent = calculateCategorySpending(budget.category, payments)
  const percentage = (spent / budget.limit) * 100
  const isOverBudget = spent > budget.limit

  return {
    spent,
    limit: budget.limit,
    percentage: Math.min(percentage, 100),
    isOverBudget,
  }
}
