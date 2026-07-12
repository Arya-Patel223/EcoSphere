import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Building2, Users, Leaf, Target, UserPlus, Check, ArrowRight,
  Sparkles, Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface ChecklistItem {
  id: string
  label: string
  icon: any
  route: string
  done: boolean
}

export function OnboardingChecklist() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile?.organization_id) return
    const orgId = profile.organization_id

    Promise.all([
      supabase.from('departments').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
      supabase.from('emission_factors').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
      supabase.from('environmental_goals').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
      supabase.from('organizations').select('onboarding_completed').eq('id', orgId).single(),
    ]).then(([deptRes, empRes, factorRes, goalRes, orgRes]) => {
      const employeeCount = (empRes as any).count || 0
      setItems([
        { id: 'dept', label: 'Create Department', icon: Building2, route: '/settings', done: (deptRes as any).count > 0 },
        { id: 'emp', label: 'Add Employees', icon: Users, route: '/settings', done: employeeCount > 1 },
        { id: 'factor', label: 'Configure Emission Factors', icon: Leaf, route: '/environmental', done: (factorRes as any).count > 0 },
        { id: 'goal', label: 'Create ESG Goal', icon: Target, route: '/environmental', done: (goalRes as any).count > 0 },
        { id: 'invite', label: 'Invite Team', icon: UserPlus, route: '/social', done: employeeCount > 1 },
      ])
      setLoading(false)
    })
  }, [profile?.organization_id])

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // If all items are done, don't show the checklist
  const completedCount = items.filter(i => i.done).length
  if (completedCount === items.length) return null

  const progress = Math.round((completedCount / items.length) * 100)

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="overflow-hidden border-primary/20 shadow-sm">
        <div className="h-1 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Welcome to EcoSphere!</CardTitle>
              <CardDescription className="mt-1">Complete these steps to set up your organization</CardDescription>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20">{progress}% complete</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="mb-4 h-1.5" />
          <div className="space-y-2">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <button
                  onClick={() => navigate(item.route)}
                  disabled={item.done}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all',
                    item.done
                      ? 'border-success/20 bg-success/5 cursor-default'
                      : 'border-border/40 hover:border-primary/30 hover:bg-primary/5'
                  )}
                >
                  <div className={cn(
                    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                    item.done ? 'bg-success/10' : 'bg-muted'
                  )}>
                    {item.done ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <span className={cn(
                    'flex-1 text-sm font-medium',
                    item.done && 'text-muted-foreground line-through'
                  )}>
                    {item.label}
                  </span>
                  {!item.done && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary/60" />
            <span>Complete all steps to unlock the full EcoSphere experience</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
