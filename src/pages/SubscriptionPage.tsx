import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CreditCard, Download, TrendingUp, Users, FileText, Bot,
  ArrowRight, Check, Sparkles, Calendar, Zap,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface OrgData {
  id: string
  name: string
  selected_plan: string
  billing_cycle: string
  trial_start: string | null
  trial_end: string | null
  logo_url: string | null
}

const PLAN_LABELS: Record<string, string> = {
  starter: 'Starter',
  professional: 'Professional',
  enterprise: 'Enterprise',
}

export default function SubscriptionPage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [org, setOrg] = useState<OrgData | null>(null)
  const [loading, setLoading] = useState(true)
  const [usage, setUsage] = useState({ employees: 0, reports: 0, aiRequests: 0, storage: 0 })

  useEffect(() => {
    if (!profile?.organization_id) return
    supabase.from('organizations').select('*').eq('id', profile.organization_id).single()
      .then(({ data }) => {
        setOrg(data as any)
        setLoading(false)
      })
    // Fetch usage stats
    const orgId = profile.organization_id
    Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
      supabase.from('carbon_transactions').select('id', { count: 'exact', head: true }).eq('organization_id', orgId),
    ]).then(([empRes, txRes]) => {
      setUsage({
        employees: empRes.count || 0,
        reports: 0,
        aiRequests: 0,
        storage: (txRes.count || 0) * 2,
      })
    })
  }, [profile?.organization_id])

  const trialDaysLeft = org?.trial_end ? Math.max(0, Math.ceil((new Date(org.trial_end).getTime() - Date.now()) / (24 * 60 * 60 * 1000))) : 0
  const isTrial = org?.trial_end && new Date(org.trial_end) > new Date()
  const planLabel = PLAN_LABELS[org?.selected_plan || 'starter'] || 'Starter'

  const employeeLimit = org?.selected_plan === 'starter' ? 20 : 999999
  const employeePct = Math.min(100, (usage.employees / employeeLimit) * 100)

  return (
    <div className="space-y-6">
      <PageHeader title="Subscription & Billing" subtitle="Manage your plan, usage, and billing" />

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : (
        <>
          {/* Current Plan */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="overflow-hidden border-border/40 shadow-sm">
              <div className="h-1 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl">Current Plan</CardTitle>
                    <CardDescription className="mt-1">Your subscription details</CardDescription>
                  </div>
                  <Badge className={cn(
                    'text-sm',
                    isTrial ? 'bg-warning/10 text-warning-foreground' : 'bg-success/10 text-success'
                  )}>
                    {isTrial ? `${trialDaysLeft} days left in trial` : 'Active'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-foreground">Plan</p>
                    <p className="mt-1 text-2xl font-bold">{planLabel}</p>
                    <p className="text-sm text-muted-foreground">
                      {org?.selected_plan === 'starter' && 'Forever Free'}
                      {org?.selected_plan === 'professional' && `₹1,999/month`}
                      {org?.selected_plan === 'enterprise' && 'Custom pricing'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-foreground">Billing Cycle</p>
                    <p className="mt-1 text-lg font-semibold capitalize">{org?.billing_cycle || 'monthly'}</p>
                    {org?.selected_plan === 'professional' && org?.billing_cycle === 'yearly' && (
                      <p className="text-xs text-success">₹19,999/year — Save 20%</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-foreground">Renewal / Trial End</p>
                    <p className="mt-1 text-lg font-semibold">
                      {org?.trial_end ? new Date(org.trial_end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </p>
                    {isTrial && (
                      <p className="text-xs text-warning-foreground">{trialDaysLeft} days remaining</p>
                    )}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button onClick={() => navigate('/pricing')}>
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Upgrade Plan
                  </Button>
                  <Button variant="outline">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Change Billing
                  </Button>
                  <Button variant="outline" onClick={() => toast.info('Invoice download coming soon')}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Usage */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <UsageCard icon={Users} label="Employees" value={usage.employees} limit={employeeLimit === 999999 ? 'Unlimited' : employeeLimit} pct={employeePct} color="var(--chart-2)" />
            <UsageCard icon={FileText} label="Reports Generated" value={usage.reports} limit={org?.selected_plan === 'starter' ? '5/mo' : 'Unlimited'} pct={0} color="var(--chart-3)" />
            <UsageCard icon={Bot} label="AI Requests Used" value={usage.aiRequests} limit={org?.selected_plan === 'starter' ? '50/mo' : 'Unlimited'} pct={0} color="var(--chart-1)" />
            <UsageCard icon={Zap} label="Storage (MB)" value={usage.storage} limit={org?.selected_plan === 'starter' ? '100' : 'Unlimited'} pct={0} color="var(--chart-4)" />
          </div>

          {/* Plan Comparison */}
          <Card className="border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Plan Comparison</CardTitle>
              <CardDescription>See what's included in each plan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="pb-3 text-left font-medium text-muted-foreground">Feature</th>
                      <th className="pb-3 text-center font-medium text-muted-foreground">Starter</th>
                      <th className="pb-3 text-center font-medium text-muted-foreground">Professional</th>
                      <th className="pb-3 text-center font-medium text-muted-foreground">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { feature: 'Employees', s: '20', p: 'Unlimited', e: 'Unlimited' },
                      { feature: 'ESG Dashboard', s: true, p: true, e: true },
                      { feature: 'Carbon Tracking', s: true, p: true, e: true },
                      { feature: 'AI Copilot', s: 'Limited', p: 'Advanced', e: 'Advanced' },
                      { feature: 'Compliance Module', s: false, p: true, e: true },
                      { feature: 'Predictive Analytics', s: false, p: true, e: true },
                      { feature: 'Custom Reports', s: false, p: true, e: true },
                      { feature: 'SSO', s: false, p: false, e: true },
                      { feature: 'API Access', s: false, p: false, e: true },
                      { feature: 'Multi Organization', s: false, p: false, e: true },
                      { feature: 'Priority Support', s: false, p: true, e: true },
                    ].map(row => (
                      <tr key={row.feature} className="border-b border-border/20">
                        <td className="py-2.5 font-medium">{row.feature}</td>
                        <td className="py-2.5 text-center"><FeatureCell value={row.s} /></td>
                        <td className="py-2.5 text-center"><FeatureCell value={row.p} highlight={org?.selected_plan === 'professional'} /></td>
                        <td className="py-2.5 text-center"><FeatureCell value={row.e} highlight={org?.selected_plan === 'enterprise'} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

function UsageCard({ icon: Icon, label, value, limit, pct, color }: {
  icon: any; label: string; value: number; limit: string | number; pct: number; color: string
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-border/40 shadow-sm">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon className="h-4 w-4" style={{ color }} />
            <span className="text-xs font-medium uppercase">{label}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-bold">{value}</span>
            <span className="text-sm text-muted-foreground">/ {limit}</span>
          </div>
          {typeof limit === 'number' && limit > 0 && (
            <Progress value={pct} className="mt-2 h-1.5" />
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

function FeatureCell({ value, highlight }: { value: boolean | string; highlight?: boolean }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className={cn('mx-auto h-4 w-4', highlight ? 'text-primary' : 'text-success')} />
    ) : (
      <span className="text-muted-foreground/30">—</span>
    )
  }
  return <span className={cn('text-xs', highlight && 'font-semibold text-primary')}>{value}</span>
}
