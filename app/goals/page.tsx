'use client'

import { useState } from 'react'
import { useFinanceData } from '@/lib/store'
import { GoalCard } from '@/components/goals/goal-card'
import { GoalForm } from '@/components/goals/goal-form'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Plus, Target } from 'lucide-react'
import type { Goal, GoalStatus } from '@/lib/types'
import { calculateGoalStatus } from '@/lib/types'

function GoalsSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-96 w-full" />
      ))}
    </div>
  )
}

export default function GoalsPage() {
  const { goals, payments, isLoaded, addGoal, updateGoal, deleteGoal } = useFinanceData()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>()
  const [filterStatus, setFilterStatus] = useState<'all' | GoalStatus>('all')

  const handleSubmit = (data: Omit<Goal, 'id' | 'createdAt'>) => {
    if (editingGoal) {
      updateGoal(editingGoal.id, data)
      toast({
        title: 'Goal updated',
        description: `"${data.name}" has been updated successfully.`,
      })
    } else {
      addGoal(data)
      toast({
        title: 'Goal created',
        description: `"${data.name}" has been added to your goals.`,
      })
    }
    setEditingGoal(undefined)
  }

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal)
    setShowForm(true)
  }

  const handleDelete = (goal: Goal) => {
    deleteGoal(goal.id)
    toast({
      title: 'Goal deleted',
      description: `"${goal.name}" has been removed.`,
      variant: 'destructive',
    })
  }

  const handleOpenChange = (open: boolean) => {
    setShowForm(open)
    if (!open) setEditingGoal(undefined)
  }

  const incomePayments = payments.filter(p => p.type === 'income')
  
  // Count goals by status
  const goalsByStatus: Record<GoalStatus | 'all', Goal[]> = {
    all: goals,
    new: goals.filter(g => calculateGoalStatus(g, payments) === 'new'),
    active: goals.filter(g => calculateGoalStatus(g, payments) === 'active'),
    completed: goals.filter(g => calculateGoalStatus(g, payments) === 'completed'),
  }
  
  const filteredGoals = filterStatus === 'all' ? goalsByStatus.all : goalsByStatus[filterStatus]

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Savings Goals</h1>
          <p className="text-muted-foreground">
            Track your progress toward financial targets
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Goal
        </Button>
      </div>

      {!isLoaded ? (
        <GoalsSkeleton />
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <Target className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium">No goals yet</h3>
          <p className="mb-4 text-sm text-muted-foreground max-w-md">
            Create your first savings goal to start tracking your progress.
            {incomePayments.length === 0 && (
              <span className="block mt-2 text-yellow-600 dark:text-yellow-500">
                Tip: Add some income payments first to contribute to your goals.
              </span>
            )}
          </p>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Goal
          </Button>
        </div>
      ) : (
        <Tabs value={filterStatus} onValueChange={(v) => setFilterStatus(v as 'all' | GoalStatus)} className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All ({goalsByStatus.all.length})</TabsTrigger>
            <TabsTrigger value="new">New ({goalsByStatus.new.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({goalsByStatus.active.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({goalsByStatus.completed.length})</TabsTrigger>
          </TabsList>

          <TabsContent value={filterStatus} className="space-y-4">
            {filteredGoals.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <Target className="mb-4 h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No {filterStatus === 'all' ? '' : filterStatus} goals</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredGoals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    payments={payments}
                    onEdit={() => handleEdit(goal)}
                    onDelete={() => handleDelete(goal)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      <GoalForm
        open={showForm}
        onOpenChange={handleOpenChange}
        goal={editingGoal}
        payments={payments}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
