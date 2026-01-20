export type PaymentType = 'income' | 'expense'
export type Interval = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface Payment {
  id: string
  title: string
  amount: number
  type: PaymentType
  interval: Interval
  startDate: string // ISO date string
  description?: string
  createdAt: string
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  contributingPaymentIds: string[]
  createdAt: string
}

export interface FinanceData {
  payments: Payment[]
  goals: Goal[]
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
  const contributingPayments = payments.filter(
    p => goal.contributingPaymentIds.includes(p.id) && p.type === 'income'
  )
  return contributingPayments.reduce((sum, p) => sum + calculateAccumulatedAmount(p), 0)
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

  const contributingPayments = payments.filter(
    p => goal.contributingPaymentIds.includes(p.id) && p.type === 'income'
  )

  const totalDailyRate = contributingPayments.reduce(
    (sum, p) => sum + calculateDailyRate(p),
    0
  )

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
