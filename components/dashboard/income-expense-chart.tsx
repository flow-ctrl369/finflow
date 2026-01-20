'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart } from 'lucide-react'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { Payment } from '@/lib/types'
import { formatCurrency, INTERVAL_TO_DAILY_RATE } from '@/lib/types'

interface IncomeExpenseChartProps {
  payments: Payment[]
}

function calculateMonthlyAmount(payment: Payment): number {
  const dailyRate = payment.amount * INTERVAL_TO_DAILY_RATE[payment.interval]
  return dailyRate * 30
}

export function IncomeExpenseChart({ payments }: IncomeExpenseChartProps) {
  const monthlyIncome = payments
    .filter(p => p.type === 'income')
    .reduce((sum, p) => sum + calculateMonthlyAmount(p), 0)

  const monthlyExpenses = payments
    .filter(p => p.type === 'expense')
    .reduce((sum, p) => sum + calculateMonthlyAmount(p), 0)

  const data = [
    { name: 'Income', value: monthlyIncome, color: 'oklch(0.72 0.19 155)' },
    { name: 'Expenses', value: monthlyExpenses, color: 'oklch(0.58 0.22 25)' },
  ]

  const total = monthlyIncome + monthlyExpenses

  if (total === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Income vs Expenses
          </CardTitle>
          <CardDescription>Monthly breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <PieChart className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Add some payments to see your income vs expenses breakdown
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
          <PieChart className="h-5 w-5" />
          Income vs Expenses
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
                paddingAngle={5}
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
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-center">
          <div className="rounded-lg bg-income/10 p-3">
            <p className="text-sm text-muted-foreground">Income</p>
            <p className="text-lg font-bold text-income">{formatCurrency(monthlyIncome)}</p>
          </div>
          <div className="rounded-lg bg-expense/10 p-3">
            <p className="text-sm text-muted-foreground">Expenses</p>
            <p className="text-lg font-bold text-expense">{formatCurrency(monthlyExpenses)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
