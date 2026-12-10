'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart as PieChartIcon, Zap } from 'lucide-react'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { Payment, Category } from '@/lib/types'
import { formatCurrency, INTERVAL_TO_DAILY_RATE, formatCategory, EXPENSE_CATEGORIES } from '@/lib/types'

interface SpendingByCategoryProps {
  payments: Payment[]
}

function calculateMonthlyAmount(payment: Payment): number {
  const dailyRate = payment.amount * INTERVAL_TO_DAILY_RATE[payment.interval]
  return dailyRate * 30
}

// Color palette for categories (using CSS variables similar to theme)
const CATEGORY_COLORS: Record<Category, string> = {
  // Income colors (less used but included)
  salary: 'oklch(0.72 0.19 155)',
  freelance: 'oklch(0.70 0.18 155)',
  investment: 'oklch(0.68 0.17 155)',
  bonus: 'oklch(0.75 0.20 155)',
  'other-income': 'oklch(0.65 0.16 155)',
  // Expense colors (main focus)
  rent: 'oklch(0.58 0.22 25)',
  utilities: 'oklch(0.65 0.20 45)',
  groceries: 'oklch(0.72 0.18 85)',
  transportation: 'oklch(0.60 0.21 35)',
  entertainment: 'oklch(0.68 0.19 295)',
  healthcare: 'oklch(0.62 0.20 15)',
  insurance: 'oklch(0.64 0.19 5)',
  dining: 'oklch(0.70 0.20 55)',
  shopping: 'oklch(0.66 0.21 345)',
  subscriptions: 'oklch(0.59 0.22 245)',
  education: 'oklch(0.71 0.17 265)',
  'other-expense': 'oklch(0.60 0.18 0)',
}

export function SpendingByCategory({ payments }: SpendingByCategoryProps) {
  // Filter only expenses
  const expenses = payments.filter(p => p.type === 'expense')

  // Group by category and sum
  const categoryTotals = new Map<Category, number>()

  expenses.forEach(payment => {
    const monthly = calculateMonthlyAmount(payment)
    const current = categoryTotals.get(payment.category) || 0
    categoryTotals.set(payment.category, current + monthly)
  })

  // Convert to array and sort by amount (descending)
  const data = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({
      name: formatCategory(category),
      category,
      value: amount,
      color: CATEGORY_COLORS[category],
    }))
    .sort((a, b) => b.value - a.value)

  const total = Array.from(categoryTotals.values()).reduce((sum, v) => sum + v, 0)

  if (total === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChartIcon className="h-5 w-5" />
            Spending by Category
          </CardTitle>
          <CardDescription>Monthly breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Zap className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Add some expense payments to see your spending breakdown
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieChartIcon className="h-5 w-5" />
          Spending by Category
        </CardTitle>
        <CardDescription>Monthly breakdown</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">Monthly Total: {formatCurrency(total)}</p>
          <div className="space-y-2">
            {data.slice(0, 5).map((item) => (
              <div key={item.category} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-medium">{formatCurrency(item.value)}</span>
              </div>
            ))}
            {data.length > 5 && (
              <p className="text-xs text-muted-foreground pt-2">
                +{data.length - 5} more categories
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
