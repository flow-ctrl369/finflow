'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, TrendingDown } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Budget, Payment } from '@/lib/types'
import { formatCurrency, formatCategory, calculateBudgetUsage } from '@/lib/types'

interface BudgetAlertsProps {
  budgets: Budget[]
  payments: Payment[]
}

export function BudgetAlerts({ budgets, payments }: BudgetAlertsProps) {
  // Get budgets that are at 80% or over
  const alertBudgets = budgets
    .map(budget => ({
      budget,
      usage: calculateBudgetUsage(budget, payments),
    }))
    .filter(({ usage }) => usage.percentage >= 80)
    .sort((a, b) => b.usage.percentage - a.usage.percentage)

  if (budgets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5" />
            Budget Status
          </CardTitle>
          <CardDescription>Track spending against your limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <TrendingDown className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mb-4">
              No budgets set yet. Create budgets to start tracking spending limits.
            </p>
            <Link href="/budgets">
              <Button>Create Budget</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (alertBudgets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-income" />
            Budget Status
          </CardTitle>
          <CardDescription>Track spending against your limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-4 h-12 w-12 rounded-full bg-income/10 flex items-center justify-center">
              <span className="text-xl font-bold text-income">✓</span>
            </div>
            <p className="text-sm text-muted-foreground">
              All budgets are within limits
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-yellow-200 dark:border-yellow-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-500" />
          Budget Alerts
        </CardTitle>
        <CardDescription>
          {alertBudgets.length} budget{alertBudgets.length !== 1 ? 's' : ''} at risk
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {alertBudgets.map(({ budget, usage }) => (
          <div
            key={budget.id}
            className={`rounded-lg border p-3 space-y-2 ${
              usage.isOverBudget
                ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950'
                : 'border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">{formatCategory(budget.category)}</span>
              <Badge
                variant={usage.isOverBudget ? 'destructive' : 'secondary'}
                className={usage.isOverBudget ? '' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}
              >
                {Math.round(usage.percentage)}%
              </Badge>
            </div>
            <div className="space-y-1">
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`absolute inset-y-0 left-0 transition-all ${
                    usage.isOverBudget ? 'bg-red-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(usage.percentage, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatCurrency(usage.spent)}</span>
                <span>{formatCurrency(usage.limit)}</span>
              </div>
            </div>
            {usage.isOverBudget && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                Over by {formatCurrency(usage.spent - usage.limit)}
              </p>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
