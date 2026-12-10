'use client'

import { useFinanceData } from '@/lib/store'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { GoalProgress } from '@/components/dashboard/goal-progress'
import { IncomeExpenseChart } from '@/components/dashboard/income-expense-chart'
import { SpendingByCategory } from '@/components/dashboard/spending-by-category'
import { BudgetAlerts } from '@/components/dashboard/budget-alerts'
import { Skeleton } from '@/components/ui/skeleton'

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { payments, goals, budgets, isLoaded } = useFinanceData()

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your finances and savings progress
        </p>
      </div>

      {!isLoaded ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <SummaryCards payments={payments} />
          
          <div className="grid gap-6 lg:grid-cols-3">
            <GoalProgress goals={goals} payments={payments} />
            <IncomeExpenseChart payments={payments} />
            <SpendingByCategory payments={payments} />
          </div>

          <BudgetAlerts budgets={budgets} payments={payments} />
        </div>
      )}
    </div>
  )
}
