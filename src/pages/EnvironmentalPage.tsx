import { useState } from 'react'
import { motion } from 'framer-motion'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  Factory, Plus, Search, Filter, Download, Leaf, Target,
  TrendingDown, Flame, Zap, Car, Plane
} from 'lucide-react'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatsCard } from '@/components/shared/StatsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { PageSummary } from '@/components/ai/PageSummary'
import { AskAIButton, HoverInsight } from '@/components/ai/AskAIButton'

const sourceIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  fleet: Car,
  purchase: Zap,
  expense: Plane,
  manufacturing: Flame,
  manual: Factory,
}

function CarbonTransactionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { emissionFactors, departments, addCarbonTransaction } = useUnifiedData()
  const [form, setForm] = useState({
    source_type: 'fleet',
    department_id: '10000000-0000-0000-0000-000000000005',
    emission_factor_id: '30000000-0000-0000-0000-000000000001',
    quantity: '',
    transaction_date: new Date().toISOString().split('T')[0],
    notes: '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const factor = emissionFactors.find((f: any) => f.id === form.emission_factor_id)
    const co2e_kg = factor ? parseFloat(form.quantity) * factor.co2e_factor : 0
    setSaving(true)
    try {
      await addCarbonTransaction({
        department_id: form.department_id,
        source_type: form.source_type,
        emission_factor_id: form.emission_factor_id,
        quantity: parseFloat(form.quantity),
        co2e_kg,
        transaction_date: form.transaction_date,
        calculation_mode: 'manual',
        notes: form.notes || null,
      })
      onClose()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Carbon Transaction</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Source Type</Label>
              <Select value={form.source_type} onValueChange={(v) => setForm({ ...form, source_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['purchase', 'manufacturing', 'expense', 'fleet', 'manual'].map(t => (
                    <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={form.department_id} onValueChange={(v) => setForm({ ...form, department_id: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {departments.map((d: any) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Emission Factor</Label>
            <Select value={form.emission_factor_id} onValueChange={(v) => setForm({ ...form, emission_factor_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {emissionFactors.map((f: any) => (
                  <SelectItem key={f.id} value={f.id}>{f.item_name} ({f.co2e_factor} kg CO₂e/{f.unit})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input type="number" placeholder="e.g. 500" value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={form.transaction_date}
                onChange={(e) => setForm({ ...form, transaction_date: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Additional context..." value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving || !form.quantity}>
            {saving ? 'Saving...' : 'Log Transaction'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function GoalDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { departments, addEnvironmentalGoal } = useUnifiedData()
  const [form, setForm] = useState({
    metric_name: '', target_value: '', baseline_value: '', start_date: new Date().toISOString().split('T')[0],
    target_date: '', department_id: '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await addEnvironmentalGoal({
        metric_name: form.metric_name,
        target_value: parseFloat(form.target_value),
        baseline_value: form.baseline_value ? parseFloat(form.baseline_value) : null,
        start_date: form.start_date,
        target_date: form.target_date,
        department_id: form.department_id && form.department_id !== 'all' ? form.department_id : null,
        status: 'active',
      })
      onClose()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>New Environmental Goal</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Metric Name</Label>
            <Input placeholder="e.g. CO2e Reduction (tonnes)" value={form.metric_name}
              onChange={(e) => setForm({ ...form, metric_name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Baseline Value</Label>
              <Input type="number" placeholder="Starting point" value={form.baseline_value}
                onChange={(e) => setForm({ ...form, baseline_value: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Target Value</Label>
              <Input type="number" placeholder="Goal to reach" value={form.target_value}
                onChange={(e) => setForm({ ...form, target_value: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Target Date</Label>
              <Input type="date" value={form.target_date} onChange={(e) => setForm({ ...form, target_date: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Department (optional)</Label>
            <Select value={form.department_id} onValueChange={(v) => setForm({ ...form, department_id: v })}>
              <SelectTrigger><SelectValue placeholder="All organization" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organization</SelectItem>
                {departments.map((d: any) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving || !form.metric_name || !form.target_value}>
            {saving ? 'Creating...' : 'Create Goal'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function EnvironmentalPage() {
  const [transactionDialog, setTransactionDialog] = useState(false)
  const [goalDialog, setGoalDialog] = useState(false)
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')

  const {
    carbonTransactions: transactions,
    environmentalGoals: goals,
    emissionFactors,
    isLoading,
    totalCarbonKg,
    carbonTrend,
    topEmissionSources,
  } = useUnifiedData()

  const totalCO2eTonnes = (totalCarbonKg / 1000).toFixed(1)
  const fleetEmissions = transactions.filter((t: any) => t.source_type === 'fleet').reduce((s: number, t: any) => s + t.co2e_kg, 0)
  const electricityEmissions = transactions.filter((t: any) => t.source_type === 'purchase').reduce((s: number, t: any) => s + t.co2e_kg, 0)
  const travelEmissions = transactions.filter((t: any) => t.source_type === 'expense').reduce((s: number, t: any) => s + t.co2e_kg, 0)

  const filteredTransactions = transactions.filter((t: any) => {
    const ms = search === '' ||
      t.departments?.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.emission_factors?.item_name?.toLowerCase().includes(search.toLowerCase())
    const msrc = sourceFilter === 'all' || t.source_type === sourceFilter
    return ms && msrc
  })

  const monthlyChartData = carbonTrend.map((d) => ({
    month: d.month,
    co2e: +(d.co2e_kg / 1000).toFixed(2),
  }))

  const sourceBreakdown = topEmissionSources.map((s) => ({
    source: s.source_type.charAt(0).toUpperCase() + s.source_type.slice(1),
    value: (s.total_kg / 1000).toFixed(1),
  }))

  const exportCSV = () => {
    const headers = ['Date', 'Department', 'Source Type', 'Factor', 'Quantity', 'CO2e (kg)']
    const rows = filteredTransactions.map(t => [
      t.transaction_date, t.departments?.name, t.source_type,
      t.emission_factors?.item_name, t.quantity, t.co2e_kg
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'carbon_transactions.csv'; a.click()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Environmental"
        subtitle="Track carbon emissions, manage goals, and monitor environmental performance"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
            <Button variant="outline" size="sm" onClick={() => setGoalDialog(true)}>
              <Target className="h-4 w-4 mr-2" /> New Goal
            </Button>
            <Button size="sm" onClick={() => setTransactionDialog(true)}>
              <Plus className="h-4 w-4 mr-2" /> Log Emission
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total CO₂e" value={`${totalCO2eTonnes}t`} subtitle="tonnes CO₂e YTD"
          icon={Factory} iconColor="text-primary" trend={{ value: -12.4, label: 'vs last year' }} delay={0} />
        <StatsCard title="Fleet Emissions" value={`${(fleetEmissions / 1000).toFixed(1)}t`} subtitle="vehicle fleet"
          icon={Car} iconColor="text-blue-500" trend={{ value: -18.2, label: 'vs last year' }} delay={0.05} />
        <StatsCard title="Electricity" value={`${(electricityEmissions / 1000).toFixed(1)}t`} subtitle="office & operations"
          icon={Zap} iconColor="text-yellow-500" trend={{ value: -8.6, label: 'vs last year' }} delay={0.1} />
        <StatsCard title="Active Goals" value={goals.filter(g => g.status === 'active').length} subtitle="environmental targets"
          icon={Target} iconColor="text-success" trend={{ value: 0, label: 'on track' }} delay={0.15} />
      </div>

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Carbon Transactions</TabsTrigger>
          <TabsTrigger value="goals">Environmental Goals</TabsTrigger>
          <TabsTrigger value="factors">Emission Factors</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by department or factor..." className="pl-9"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-44">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Source type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {['fleet', 'purchase', 'expense', 'manufacturing', 'manual'].map(s => (
                  <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Department</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Source</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Factor</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quantity</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">CO₂e (kg)</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(7)].map((_, j) => (
                          <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                        ))}
                      </tr>
                    ))
                  ) : filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Factory className="h-10 w-10 text-muted-foreground/40" />
                          <p className="text-sm text-muted-foreground">No transactions found</p>
                          <Button size="sm" onClick={() => setTransactionDialog(true)}>Log your first emission</Button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((t: any) => {
                      const SourceIcon = sourceIcons[t.source_type] || Factory
                      return (
                        <motion.tr
                          key={t.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                            {new Date(t.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
                                {(t.departments?.name || t.departments?.code || '?').slice(0, 3)}
                              </div>
                              <span className="font-medium text-sm">{t.departments?.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <SourceIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="capitalize text-sm text-muted-foreground">{t.source_type}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{t.emission_factors?.item_name}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium">
                            {t.quantity.toLocaleString()} <span className="text-muted-foreground text-xs">{t.emission_factors?.unit}</span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-sm font-semibold text-foreground">{t.co2e_kg.toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={cn(
                              'text-[10px] rounded-full px-2 py-0.5 font-medium border',
                              t.calculation_mode === 'auto'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : 'bg-muted text-muted-foreground border-border'
                            )}>
                              {t.calculation_mode}
                            </span>
                          </td>
                        </motion.tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
            {filteredTransactions.length > 0 && (
              <div className="border-t border-border px-4 py-3 flex items-center justify-between text-xs text-muted-foreground bg-muted/20">
                <span>Showing {filteredTransactions.length} transactions</span>
                <span className="font-semibold text-foreground">
                  Total: {filteredTransactions.reduce((s, t) => s + t.co2e_kg, 0).toLocaleString()} kg CO₂e
                </span>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setGoalDialog(true)}>
              <Plus className="h-4 w-4 mr-2" /> New Goal
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {goals.map((goal: any) => {
              const baseline = goal.baseline_value || 100
              const current = baseline * 0.85
              const progress = Math.round(((baseline - current) / (baseline - goal.target_value)) * 100)
              const safeProgress = Math.min(100, Math.max(0, progress))
              const daysLeft = Math.ceil((new Date(goal.target_date).getTime() - Date.now()) / 86400000)
              const overdue = daysLeft < 0
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                        <Target className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold line-clamp-2">{goal.metric_name}</p>
                        <p className="text-xs text-muted-foreground">{goal.departments?.name || 'All Departments'}</p>
                      </div>
                    </div>
                    <StatusBadge status={goal.status} />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-semibold">{safeProgress}%</span>
                    </div>
                    <Progress value={safeProgress} className="h-2" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Baseline: {goal.baseline_value}</span>
                      <span>Target: {goal.target_value}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Due {new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className={cn('text-xs font-medium', overdue ? 'text-[var(--alert)]' : daysLeft < 30 ? 'text-[var(--alert)]' : 'text-muted-foreground')}>
                      {overdue ? 'Overdue' : `${daysLeft}d left`}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        {/* Emission Factors Tab */}
        <TabsContent value="factors">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Factor Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Source Type</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">CO₂e Factor</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Unit</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Effective From</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {emissionFactors.map((f: any) => (
                    <tr key={f.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{f.item_name}</td>
                      <td className="px-4 py-3 capitalize text-muted-foreground">{f.source_type}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">{f.co2e_factor}</td>
                      <td className="px-4 py-3 text-muted-foreground">kg CO₂e/{f.unit}</td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(f.effective_from).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-center"><StatusBadge status={f.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Monthly CO₂e Trend (tonnes)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData}>
                    <defs>
                      <linearGradient id="envGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--eco)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--eco)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Area type="monotone" dataKey="co2e" stroke="var(--eco)" strokeWidth={2}
                      fill="url(#envGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Emissions by Source (tonnes CO₂e)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sourceBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="source" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={70} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Bar dataKey="value" fill="var(--eco)" radius={[0, 4, 4, 0]} name="CO₂e (t)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {topEmissionSources.map((s) => {
              const Icon = sourceIcons[s.source_type] || Factory
              return (
                <div key={s.source_type} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium capitalize">{s.source_type}</span>
                  </div>
                  <p className="text-xl font-bold">{(s.total_kg / 1000).toFixed(1)}t</p>
                  <p className="text-xs text-muted-foreground">{s.percentage.toFixed(0)}% of total</p>
                </div>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      <CarbonTransactionDialog open={transactionDialog} onClose={() => setTransactionDialog(false)} />
      <GoalDialog open={goalDialog} onClose={() => setGoalDialog(false)} />
      <PageSummary page="/environmental" />
    </div>
  )
}
