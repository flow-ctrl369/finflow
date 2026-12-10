'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Target } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Goal, Payment } from '@/lib/types'
import {
  formatCurrency,
  formatDate,
  formatTimeRemaining,
  calculateGoalProgress,
  calculateTimeToComplete,
  calculateDaysInProgress,
  calculateGoalStatus,
  getGoalStatusColor,
  formatGoalStatus,
} from '@/lib/types'

interface GoalProgressProps {
  goals: Goal[]
  payments: Payment[]
}

function getProgressColor(percentage: number): string {
  if (percentage < 33) return 'bg-expense'
  if (percentage < 66) return 'bg-yellow-500'
  return 'bg-income'
}

export function GoalProgress({ goals, payments }: GoalProgressProps) {
  if (goals.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Savings Goals
          </CardTitle>
          <CardDescription>Track progress toward your financial goals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Target className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mb-4">
              No goals yet. Create your first savings goal to start tracking!
            </p>
            <Link href="/goals">
              <Button>Create Goal</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Savings Goals
        </CardTitle>
        <CardDescription>Track progress toward your financial goals</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {goals.map((goal) => {
          const current = calculateGoalProgress(goal, payments)
          const percentage = Math.min((current / goal.targetAmount) * 100, 100)
          const timeToComplete = calculateTimeToComplete(goal, payments)
          const status = calculateGoalStatus(goal, payments)

          return (
            <div key={goal.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{goal.name}</h4>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getGoalStatusColor(status)}`}>
                      {formatGoalStatus(status)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Started {formatDate(goal.startDate)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(current)} of {formatCurrency(goal.targetAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold">{percentage.toFixed(0)}%</span>
                </div>
              </div>
              
              <div className="relative h-12 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out ${getProgressColor(percentage)}`}
                  style={{ width: `${percentage}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-medium text-foreground mix-blend-difference">
                    {formatCurrency(current)} / {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
              </div>

              {timeToComplete && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {calculateDaysInProgress(goal.startDate)} days in progress
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {timeToComplete.days === 0 ? (
                      <span className="text-income font-medium">Goal reached!</span>
                    ) : (
                      <>
                        <span className="font-medium">{formatTimeRemaining(timeToComplete.days)}</span>
                        {' until complete ('}
                        {formatDate(timeToComplete.date)}
                        {')'}
                      </>
                    )}
                  </p>
                </div>
              )}
              
              {!timeToComplete && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {calculateDaysInProgress(goal.startDate)} days in progress
                  </p>
                  <p className="text-sm text-muted-foreground">
                    No contributing payments selected
                  </p>
                </div>
              )}
            </div>
          )
        })}
        
        <div className="pt-2">
          <Link href="/goals">
            <Button variant="outline" className="w-full bg-transparent">
              Manage Goals
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
