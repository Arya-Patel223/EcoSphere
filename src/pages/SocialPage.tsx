import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, Plus, Search, CheckCircle, Clock, Upload, AlertCircle, UserCheck } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatsCard } from '@/components/shared/StatsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { PageSummary } from '@/components/ai/PageSummary'

function ActivityDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories, departments, addCSRActivity } = useUnifiedData()
  const [form, setForm] = useState({
    title: '', description: '', category_id: '20000000-0000-0000-0000-000000000001',
    start_date: new Date().toISOString().split('T')[0], end_date: '', evidence_required: 'true',
    department_id: '_all',
  })
  const [submitting, setSubmitting] = useState(false)

  const csrCategories = (categories || []).filter((c: any) => c.type === 'csr_activity')

  const handleSubmit = async () => {
    if (!form.title) return
    setSubmitting(true)
    try {
      await addCSRActivity({
        category_id: form.category_id,
        title: form.title,
        description: form.description || null,
        start_date: form.start_date,
        end_date: form.end_date || null,
        evidence_required: form.evidence_required === 'true',
        department_id: form.department_id === '_all' ? null : form.department_id,
        status: 'planned',
      })
      onClose()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>New CSR Activity</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input placeholder="Activity name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {csrCategories.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="Describe the activity..." value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={form.department_id} onValueChange={(v) => setForm({ ...form, department_id: v })}>
                <SelectTrigger><SelectValue placeholder="All departments" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">All departments</SelectItem>
                  {(departments || []).map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Evidence Required</Label>
              <Select value={form.evidence_required} onValueChange={(v) => setForm({ ...form, evidence_required: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Required</SelectItem>
                  <SelectItem value="false">Not Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !form.title}>
            {submitting ? 'Creating...' : 'Create Activity'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function SocialPage() {
  const [activityDialog, setActivityDialog] = useState(false)
  const [search, setSearch] = useState('')
  const { profile } = useAuth()
  const {
    csrActivities: activities,
    employeeParticipations: participations,
    trainingRecords,
    diversityMetrics,
    isLoading,
    approveParticipation,
  } = useUnifiedData()

  const totalParticipants = (participations || []).filter((p: any) => p.approval_status === 'approved').length
  const pendingApprovals = (participations || []).filter((p: any) => p.approval_status === 'pending').length
  const activeActivities = (activities || []).filter((a: any) => a.status === 'active' || a.status === 'planned').length
  const avgDiversity = (diversityMetrics || []).length
    ? (diversityMetrics.reduce((s: number, d: any) => s + (d.gender_diversity_ratio || 0), 0) / diversityMetrics.length).toFixed(1)
    : '0'

  const filtered = (activities || []).filter((a: any) =>
    search === '' || a.title.toLowerCase().includes(search.toLowerCase())
  )

  const divChartData = (diversityMetrics || []).map((d: any) => ({
    dept: d.departments?.name?.split(' ')[0],
    ratio: d.gender_diversity_ratio,
    headcount: d.headcount,
  }))

  // Derive per-activity participation counts from the unified participations list,
  // since context csr_activities don't carry nested employee_participations.
  const participantsByActivity = new Map<string, { total: number; approved: number }>()
  for (const p of (participations || [])) {
    const key = p.csr_activity_id
    if (!key) continue
    const entry = participantsByActivity.get(key) || { total: 0, approved: 0 }
    entry.total += 1
    if (p.approval_status === 'approved') entry.approved += 1
    participantsByActivity.set(key, entry)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Social"
        subtitle="Manage CSR activities, employee participation, training, and diversity metrics"
        actions={
          <Button size="sm" onClick={() => setActivityDialog(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Activity
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Active Activities" value={activeActivities} subtitle="CSR & programs"
          icon={Users} iconColor="text-blue-500" trend={{ value: 12, label: 'vs last quarter' }} delay={0} />
        <StatsCard title="Participants" value={totalParticipants} subtitle="approved participations"
          icon={UserCheck} iconColor="text-success" trend={{ value: 8, label: 'vs last month' }} delay={0.05} />
        <StatsCard title="Pending Approvals" value={pendingApprovals} subtitle="awaiting review"
          icon={Clock} iconColor="text-warning-foreground" delay={0.1} />
        <StatsCard title="Gender Diversity" value={`${avgDiversity}%`} subtitle="female representation"
          icon={Users} iconColor="text-purple-500" trend={{ value: 3.2, label: 'vs last year' }} delay={0.15} />
      </div>

      <Tabs defaultValue="activities">
        <TabsList>
          <TabsTrigger value="activities">CSR Activities</TabsTrigger>
          <TabsTrigger value="participation">
            Participations
            {pendingApprovals > 0 && (
              <span className="ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                {pendingApprovals}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="diversity">Diversity</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
        </TabsList>

        {/* Activities */}
        <TabsContent value="activities" className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search activities..." className="pl-9" value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="col-span-3 flex flex-col items-center justify-center py-16 gap-3">
                <Users className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No activities found</p>
                <Button size="sm" onClick={() => setActivityDialog(true)}>Create first activity</Button>
              </div>
            ) : (
              filtered.map((activity: any) => {
                const counts = participantsByActivity.get(activity.id) || { total: 0, approved: 0 }
                return (
                  <motion.div key={activity.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-border bg-card p-5 shadow-sm card-hover">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'color-mix(in oklch, var(--social) 12%, transparent)' }}>
                          <Users className="h-4 w-4" style={{ color: 'var(--social)' }} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold line-clamp-1">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">{activity.categories?.name}</p>
                        </div>
                      </div>
                      <StatusBadge status={activity.status} />
                    </div>
                    {activity.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{activity.description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                      <span>{new Date(activity.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      <span>{activity.departments?.name || 'All Depts'}</span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>{counts.approved}/{counts.total} participating</span>
                      </div>
                      {activity.evidence_required && (
                        <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--alert)' }}>
                          <Upload className="h-3.5 w-3.5" />
                          <span>Proof required</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Participations */}
        <TabsContent value="participation">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-border bg-muted/20 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Participation Approvals</h3>
              {pendingApprovals > 0 && (
                <span className="text-xs font-medium rounded-full px-2 py-0.5"
                  style={{ color: 'var(--alert-foreground)', background: 'color-mix(in oklch, var(--alert) 12%, transparent)' }}>
                  {pendingApprovals} pending
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/20">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Activity</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-muted-foreground">Points</th>
                    {['admin', 'manager'].includes(profile?.role || '') && (
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(participations || []).slice(0, 20).map((p: any) => (
                    <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-bold">
                            {p.profiles?.full_name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{p.profiles?.full_name}</p>
                            <p className="text-xs text-muted-foreground capitalize">{p.profiles?.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.csr_activities?.title}</td>
                      <td className="px-4 py-3 text-center"><StatusBadge status={p.approval_status} /></td>
                      <td className="px-4 py-3 text-right text-sm font-semibold">{p.points_earned}</td>
                      {['admin', 'manager'].includes(profile?.role || '') && (
                        <td className="px-4 py-3">
                          {p.approval_status === 'pending' && (
                            <div className="flex items-center justify-center gap-2">
                              <Button size="sm" variant="outline"
                                className="h-7 text-xs border-success/40 text-success hover:bg-success/10"
                                onClick={() => approveParticipation(p.id, true)}>
                                <CheckCircle className="h-3 w-3 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline"
                                className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive/10"
                                onClick={() => approveParticipation(p.id, false)}>
                                Reject
                              </Button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Diversity */}
        <TabsContent value="diversity" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-4">Gender Diversity by Department (%)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={divChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="dept" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }}
                    formatter={(v: any) => [`${v}%`, 'Female Ratio']} />
                  <Bar dataKey="ratio" fill="var(--social)" radius={[4, 4, 0, 0]} name="Female %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {(diversityMetrics || []).map((d: any) => (
              <div key={d.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground truncate mb-2">{d.departments?.name}</p>
                <p className="text-2xl font-bold text-foreground">{d.gender_diversity_ratio}%</p>
                <p className="text-xs text-muted-foreground mt-0.5">female · {d.headcount} total</p>
                <Progress value={d.gender_diversity_ratio || 0} className="h-1 mt-2" />
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Training */}
        <TabsContent value="training">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Training</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-muted-foreground">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(trainingRecords || []).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <AlertCircle className="h-10 w-10 text-muted-foreground/30" />
                          <p className="text-sm text-muted-foreground">No training records found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    (trainingRecords || []).slice(0, 20).map((t: any) => (
                      <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium">{t.training_name}</td>
                        <td className="px-4 py-3 text-center"><StatusBadge status={t.status} /></td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {t.completed_at ? new Date(t.completed_at).toLocaleDateString() : '–'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ActivityDialog open={activityDialog} onClose={() => setActivityDialog(false)} />
      <PageSummary page="/social" />
    </div>
  )
}
