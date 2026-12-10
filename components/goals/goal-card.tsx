'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MoreVertical, Edit, Trash2, Target, Calendar, CheckCircle2 } from 'lucide-react'
import type { Goal, Payment } from '@/lib/types'
import {
  formatCurrency,
  formatDate,
  formatTimeRemaining,
  calculateGoalProgress,
  calculateTimeToComplete,
  calculateDailyRate,
  calculateGoalStatus,
  getGoalStatusColor,
  formatGoalStatus,
} from '@/lib/types'

interface GoalCardProps {
  goal: Goal
  payments: Payment[]
  onEdit: () => void
  onDelete: () => void
}

function getProgressColor(percentage: number): string {
  if (percentage < 33) return 'bg-expense'
  if (percentage < 66) return 'bg-yellow-500'
  return 'bg-income'
}

function getProgressGradient(percentage: number): string {
  if (percentage < 33) return 'from-expense/20 to-expense/5'
  if (percentage < 66) return 'from-yellow-500/20 to-yellow-500/5'
  return 'from-income/20 to-income/5'
}

export function GoalCard({ goal, payments, onEdit, onDelete }: GoalCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const current = calculateGoalProgress(goal, payments)
  const percentage = Math.min((current / goal.targetAmount) * 100, 100)
  const timeToComplete = calculateTimeToComplete(goal, payments)
  const isComplete = percentage >= 100
  const status = calculateGoalStatus(goal, payments)

  const totalDailyRate = (goal.contributions || []).reduce((sum, contrib) => {
    const payment = payments.find(p => p.id === contrib.paymentId)
    return payment ? sum + calculateDailyRate(payment) : sum
  }, 0)

  const contributingPayments = (goal.contributions || []).map(contrib => 
    payments.find(p => p.id === contrib.paymentId)
  ).filter((p): p is Payment => p !== undefined)

  return (
    <>
      <Card className={`group relative overflow-hidden transition-all hover:shadow-lg ${isComplete ? 'border-income/50' : ''}`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${getProgressGradient(percentage)} opacity-50`} />
        
        <CardHeader className="relative pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {isComplete ? (
                <CheckCircle2 className="h-5 w-5 text-income" />
              ) : (
                <Target className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <CardTitle className="text-xl">{goal.name}</CardTitle>
                <span className={`inline-block text-xs font-semibold px-2 py-1 rounded mt-1 ${getGoalStatusColor(status)}`}>
                  {formatGoalStatus(status)}
                </span>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <CardDescription className="space-y-1">
            <div>Created {formatDate(goal.createdAt)}</div>
            <div>Started {formatDate(goal.startDate)}</div>
          </CardDescription>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {/* Main Progress Display */}
          <div className="text-center py-2">
            <div className="text-4xl font-bold mb-1">
              {percentage.toFixed(0)}%
            </div>
            <div className="text-sm text-muted-foreground">
              {formatCurrency(current)} of {formatCurrency(goal.targetAmount)}
            </div>
          </div>

          {/* Large Progress Bar */}
          <div className="relative h-14 w-full overflow-hidden rounded-xl bg-muted">
            <div
              className={`absolute inset-y-0 left-0 transition-all duration-700 ease-out ${getProgressColor(percentage)}`}
              style={{ width: `${percentage}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-semibold text-foreground mix-blend-difference">
                {formatCurrency(current)} / {formatCurrency(goal.targetAmount)}
              </span>
            </div>
          </div>

          {/* Time to Complete */}
          <div className="rounded-lg bg-muted/50 p-3">
            {isComplete ? (
              <div className="flex items-center justify-center gap-2 text-income">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">Goal Complete!</span>
              </div>
            ) : timeToComplete ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Time to Complete</p>
                  <p className="font-semibold">{formatTimeRemaining(timeToComplete.days)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Projected Date</p>
                  <p className="font-semibold flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(timeToComplete.date)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center">
                No contributing payments selected
              </p>
            )}
          </div>

          {/* Contributing Payments */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Contributing Payments ({contributingPayments.length})
            </p>
            {contributingPayments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {contributingPayments.map((payment) => (
                  <Badge key={payment.id} variant="secondary" className="bg-income/10 text-income border-income/20">
                    {payment.title} ({formatCurrency(payment.amount)})
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">None selected</p>
            )}
            
            {totalDailyRate > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                Contributing {formatCurrency(totalDailyRate)}/day ({formatCurrency(totalDailyRate * 30)}/month)
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Goal</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{goal.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
