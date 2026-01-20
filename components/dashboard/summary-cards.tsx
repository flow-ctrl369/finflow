'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import type { Payment } from '@/lib/types'
import { formatCurrency, INTERVAL_TO_DAILY_RATE } from '@/lib/types'

interface SummaryCardsProps {
  payments: Payment[]
}

function calculateMonthlyAmount(payment: Payment): number {
  const dailyRate = payment.amount * INTERVAL_TO_DAILY_RATE[payment.interval]
  return dailyRate * 30
}

export function SummaryCards({ payments }: SummaryCardsProps) {
  const monthlyIncome = payments
    .filter(p => p.type === 'income')
    .reduce((sum, p) => sum + calculateMonthlyAmount(p), 0)

  const monthlyExpenses = payments
    .filter(p => p.type === 'expense')
    .reduce((sum, p) => sum + calculateMonthlyAmount(p), 0)

  const netCashFlow = monthlyIncome - monthlyExpenses

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-income" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-income">
            {formatCurrency(monthlyIncome)}
          </div>
          <p className="text-xs text-muted-foreground">
            From {payments.filter(p => p.type === 'income').length} income sources
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-expense" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-expense">
            {formatCurrency(monthlyExpenses)}
          </div>
          <p className="text-xs text-muted-foreground">
            From {payments.filter(p => p.type === 'expense').length} expense items
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-income' : 'text-expense'}`}>
            {netCashFlow >= 0 ? '+' : ''}{formatCurrency(netCashFlow)}
          </div>
          <p className="text-xs text-muted-foreground">
            {netCashFlow >= 0 ? 'Surplus' : 'Deficit'} per month
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
