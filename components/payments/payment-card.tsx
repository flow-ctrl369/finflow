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
import { MoreVertical, Edit, Trash2, TrendingUp, TrendingDown, Calendar, Clock } from 'lucide-react'
import type { Payment } from '@/lib/types'
import {
  formatCurrency,
  formatInterval,
  formatDate,
  formatCategory,
  calculateAccumulatedAmount,
  calculateNextOccurrence,
  calculateIntervalsElapsed,
} from '@/lib/types'

interface PaymentCardProps {
  payment: Payment
  onEdit: () => void
  onDelete: () => void
}

export function PaymentCard({ payment, onEdit, onDelete }: PaymentCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const accumulated = calculateAccumulatedAmount(payment)
  const nextOccurrence = calculateNextOccurrence(payment)
  const intervalsElapsed = calculateIntervalsElapsed(payment.startDate, payment.interval)

  const isIncome = payment.type === 'income'

  return (
    <>
      <Card className="group relative overflow-hidden transition-all hover:shadow-md">
        <div className={`absolute inset-y-0 left-0 w-1 ${isIncome ? 'bg-income' : 'bg-expense'}`} />
        
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">{payment.title}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Badge variant={isIncome ? 'default' : 'destructive'} className={isIncome ? 'bg-income hover:bg-income/90' : ''}>
                  {isIncome ? (
                    <TrendingUp className="mr-1 h-3 w-3" />
                  ) : (
                    <TrendingDown className="mr-1 h-3 w-3" />
                  )}
                  {isIncome ? 'Income' : 'Expense'}
                </Badge>
                <Badge variant="outline" className="font-normal">
                  {formatCategory(payment.category)}
                </Badge>
                <span className="text-xs text-muted-foreground">{formatInterval(payment.interval)}</span>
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

        <CardContent className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-bold ${isIncome ? 'text-income' : 'text-expense'}`}>
              {formatCurrency(payment.amount)}
            </span>
            <span className="text-sm text-muted-foreground">
              per {payment.interval.replace('ly', '')}
            </span>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Accumulated</span>
              <span className="font-medium">{formatCurrency(accumulated)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Occurrences</span>
              <span className="font-medium">{intervalsElapsed}x</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Started {formatDate(payment.startDate)}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Next: {formatDate(nextOccurrence)}
            </div>
          </div>

          {payment.description && (
            <p className="text-sm text-muted-foreground border-t pt-2">
              {payment.description}
            </p>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Payment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{payment.title}&quot;? This action cannot be undone
              and will also remove this payment from any associated goals.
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
