'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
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
import { MoreVertical, Edit, Trash2, AlertTriangle, TrendingUp } from 'lucide-react'
import type { Budget, Payment } from '@/lib/types'
import { formatCurrency, formatCategory, calculateBudgetUsage } from '@/lib/types'

interface BudgetCardProps {
  budget: Budget
  payments: Payment[]
  onEdit: () => void
  onDelete: () => void
}

export function BudgetCard({ budget, payments, onEdit, onDelete }: BudgetCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const usage = calculateBudgetUsage(budget, payments)
  const remaining = budget.limit - usage.spent
  const isOver = usage.isOverBudget
  
  // Calculate spending velocity (daily burn rate)
  const daysIntoMonth = Math.min(new Date().getDate(), 30) // Current day of month (max 30 for simplicity)
  const dailyBurnRate = usage.spent / daysIntoMonth
  const projectedMonthlySpend = dailyBurnRate * 30
  const daysUntilBudgetExceeded = dailyBurnRate > 0 ? Math.ceil(budget.limit / dailyBurnRate) : Infinity

  return (
    <>
      <Card className={`group relative overflow-hidden transition-all hover:shadow-md ${isOver ? 'border-destructive/50' : ''}`}>
        <div className={`absolute inset-y-0 left-0 w-1 ${isOver ? 'bg-destructive' : 'bg-primary'}`} />

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg flex items-center gap-2">
                {formatCategory(budget.category)}
                {isOver && <AlertTriangle className="h-4 w-4 text-destructive" />}
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Monthly Budget
              </CardDescription>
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
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Spent</span>
              <span className={`text-lg font-bold ${isOver ? 'text-destructive' : 'text-foreground'}`}>
                {formatCurrency(usage.spent)}
              </span>
            </div>
            <Progress
              value={usage.percentage}
              className={isOver ? 'h-2 bg-destructive/20' : 'h-2'}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{Math.round(usage.percentage)}% of {formatCurrency(budget.limit)}</span>
              <span>
                {isOver ? (
                  <span className="text-destructive font-medium">
                    Over by {formatCurrency(usage.spent - budget.limit)}
                  </span>
                ) : (
                  <span className="text-primary">
                    {formatCurrency(remaining)} left
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Spending Velocity */}
          <div className="rounded-lg bg-muted/50 p-3 space-y-2 border-t">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                <span>Daily Burn Rate</span>
              </div>
              <span className="font-semibold">{formatCurrency(dailyBurnRate)}/day</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Projected this month</span>
              <span className={`font-medium ${projectedMonthlySpend > budget.limit ? 'text-destructive' : ''}`}>
                {formatCurrency(projectedMonthlySpend)}
              </span>
            </div>
            {!isOver && daysUntilBudgetExceeded !== Infinity && daysUntilBudgetExceeded <= 30 && (
              <div className="text-xs text-yellow-600 dark:text-yellow-500 font-medium">
                ⚠️ Budget exceeded in ~{Math.ceil(daysUntilBudgetExceeded)} days
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Budget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the budget for {formatCategory(budget.category).toLowerCase()}?
              This action cannot be undone.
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
