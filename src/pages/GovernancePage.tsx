import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Plus, Search, CheckCircle, AlertTriangle, Clock, FileText, Calendar } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatsCard } from '@/components/shared/StatsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { PageSummary } from '@/components/ai/PageSummary'

const severityColor: Record<string, string> = {
  low: 'text-success bg-success/10',
  medium: 'text-warning-foreground bg-warning/10',
  high: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/20',
  critical: 'text-destructive bg-destructive/10',
}

function AuditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { departments, addAudit } = useUnifiedData()
  const [form, setForm] = useState({
    title: '', audit_type: 'internal', scheduled_date: new Date().toISOString().split('T')[0],
    auditor: '', department_id: '_all',
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!form.title) return
    setSubmitting(true)
    try {
      await addAudit({
        title: form.title,
        audit_type: form.audit_type,
        scheduled_date: form.scheduled_date,
        auditor: form.auditor || null,
        department_id: form.department_id === '_all' ? null : form.department_id,
        status: 'scheduled',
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
        <DialogHeader><DialogTitle>Schedule Audit</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input placeholder="Audit title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.audit_type} onValueChange={(v) => setForm({ ...form, audit_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="external">External</SelectItem>
                  <SelectItem value="regulatory">Regulatory</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Scheduled Date</Label>
              <Input type="date" value={form.scheduled_date} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Auditor</Label>
            <Input placeholder="Name or organization" value={form.auditor} onChange={(e) => setForm({ ...form, auditor: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Department (optional)</Label>
            <Select value={form.department_id} onValueChange={(v) => setForm({ ...form, department_id: v })}>
              <SelectTrigger><SelectValue placeholder="All organization" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_all">All organization</SelectItem>
                {(departments || []).map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !form.title}>
            {submitting ? 'Scheduling...' : 'Schedule Audit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PolicyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addPolicy } = useUnifiedData()
  const [form, setForm] = useState({ title: '', description: '', category: 'Governance', version: '1' })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!form.title) return
    setSubmitting(true)
    try {
      await addPolicy({
        title: form.title,
        description: form.description || null,
        category: form.category,
        version: parseInt(form.version),
        status: 'draft',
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
        <DialogHeader><DialogTitle>Create Policy</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input placeholder="Policy title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Environmental">Environmental</SelectItem>
                  <SelectItem value="Social">Social</SelectItem>
                  <SelectItem value="Governance">Governance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Version</Label>
              <Input type="number" min="1" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="Policy summary..." value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !form.title}>
            {submitting ? 'Creating...' : 'Create Policy'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function GovernancePage() {
  const [auditDialog, setAuditDialog] = useState(false)
  const [policyDialog, setPolicyDialog] = useState(false)
  const [search, setSearch] = useState('')
  const { profile } = useAuth()
  const {
    policies, audits, complianceIssues, esgScores, isLoading,
    publishPolicy, resolveComplianceIssue,
  } = useUnifiedData()

  const publishedPolicies = policies.filter(p => p.status === 'published').length
  const completedAudits = audits.filter(a => a.status === 'completed').length
  const openIssues = complianceIssues.filter((i: any) => i.status === 'open' || i.status === 'in_progress').length
  const criticalIssues = complianceIssues.filter((i: any) => i.severity === 'critical' && i.status !== 'resolved').length

  const filteredPolicies = policies.filter(p =>
    search === '' || p.title.toLowerCase().includes(search.toLowerCase())
  )

  const handlePublish = async (id: string) => {
    try {
      await publishPolicy(id)
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleResolve = async (id: string) => {
    try {
      await resolveComplianceIssue(id)
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Governance"
        subtitle="Manage policies, audits, compliance issues, and regulatory requirements"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setAuditDialog(true)}>
              <Calendar className="h-4 w-4 mr-2" /> Schedule Audit
            </Button>
            <Button size="sm" onClick={() => setPolicyDialog(true)}>
              <Plus className="h-4 w-4 mr-2" /> New Policy
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Published Policies" value={publishedPolicies} subtitle="active policies"
          icon={FileText} iconColor="text-primary" trend={{ value: 2, label: 'this quarter' }} delay={0} />
        <StatsCard title="Audits Completed" value={completedAudits} subtitle={`out of ${audits.length} total`}
          icon={CheckCircle} iconColor="text-success" delay={0.05} />
        <StatsCard title="Open Issues" value={openIssues} subtitle="requiring action"
          icon={AlertTriangle} iconColor="text-warning-foreground" delay={0.1} />
        <StatsCard title="Critical Issues" value={criticalIssues} subtitle="high priority"
          icon={Shield} iconColor="text-destructive" delay={0.15} />
      </div>

      <Tabs defaultValue="policies">
        <TabsList>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
          <TabsTrigger value="compliance">
            Compliance Issues
            {openIssues > 0 && (
              <span className="ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] text-white">
                {openIssues}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Policies */}
        <TabsContent value="policies" className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search policies..." className="pl-9" value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : (
              filteredPolicies.map((policy: any) => (
                <motion.div key={policy.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm card-hover">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: 'color-mix(in oklch, var(--gov) 12%, transparent)' }}>
                        <Shield className="h-4 w-4" style={{ color: 'var(--gov)' }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{policy.title}</p>
                        <p className="text-xs text-muted-foreground">{policy.category} · v{policy.version}</p>
                      </div>
                    </div>
                    <StatusBadge status={policy.status} />
                  </div>
                  {policy.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{policy.description}</p>
                  )}
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {policy.published_at
                        ? `Published ${new Date(policy.published_at).toLocaleDateString()}`
                        : 'Not yet published'}
                    </span>
                    {policy.status === 'draft' && ['admin'].includes(profile?.role || '') && (
                      <Button size="sm" variant="outline" className="h-7 text-xs"
                        onClick={() => handlePublish(policy.id)}>
                        Publish
                      </Button>
                    )}
                    {policy.acknowledgement_deadline && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Due {new Date(policy.acknowledgement_deadline).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>

        {/* Audits */}
        <TabsContent value="audits">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Audit Title</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Department</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Auditor</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Scheduled</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {audits.map((audit: any) => {
                    const isOverdue = audit.status !== 'completed' && audit.status !== 'cancelled'
                      && audit.scheduled_date && new Date(audit.scheduled_date) < new Date()
                    return (
                      <motion.tr key={audit.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium">{audit.title}</p>
                        </td>
                        <td className="px-4 py-3 capitalize text-muted-foreground">{audit.audit_type || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{audit.departments?.name || 'Organization-wide'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{audit.auditor || '—'}</td>
                        <td className={cn('px-4 py-3 text-muted-foreground', isOverdue && 'font-medium')}
                          style={isOverdue ? { color: 'var(--alert)' } : undefined}>
                          {new Date(audit.scheduled_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {isOverdue && <span className="ml-1 text-xs">(Overdue)</span>}
                        </td>
                        <td className="px-4 py-3 text-center"><StatusBadge status={audit.status} /></td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Compliance Issues */}
        <TabsContent value="compliance">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Description</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Audit</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Owner</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Severity</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Due Date</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Status</th>
                    {['admin', 'manager'].includes(profile?.role || '') && (
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {complianceIssues.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <CheckCircle className="h-10 w-10 text-success/40" />
                          <p className="text-sm text-muted-foreground">No compliance issues</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    complianceIssues.map((issue: any) => {
                      const isOverdue = new Date(issue.due_date) < new Date() && issue.status !== 'resolved'
                      return (
                        <motion.tr key={issue.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-sm line-clamp-2 max-w-xs">{issue.description}</p>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{issue.audits?.title}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{issue.profiles?.full_name}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={cn('text-xs rounded-full px-2 py-0.5 font-medium capitalize', severityColor[issue.severity])}>
                              {issue.severity}
                            </span>
                          </td>
                          <td className={cn('px-4 py-3 text-sm', isOverdue ? 'font-medium' : 'text-muted-foreground')}
                            style={isOverdue ? { color: 'var(--alert)' } : undefined}>
                            {new Date(issue.due_date).toLocaleDateString()}
                            {isOverdue && <span className="ml-1 text-xs">(Overdue)</span>}
                          </td>
                          <td className="px-4 py-3 text-center"><StatusBadge status={issue.status} /></td>
                          {['admin', 'manager'].includes(profile?.role || '') && (
                            <td className="px-4 py-3 text-center">
                              {issue.status !== 'resolved' && (
                                <Button size="sm" variant="outline" className="h-7 text-xs"
                                  onClick={() => handleResolve(issue.id)}>
                                  <CheckCircle className="h-3 w-3 mr-1" /> Resolve
                                </Button>
                              )}
                            </td>
                          )}
                        </motion.tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <AuditDialog open={auditDialog} onClose={() => setAuditDialog(false)} />
      <PolicyDialog open={policyDialog} onClose={() => setPolicyDialog(false)} />
      <PageSummary page="/governance" />
    </div>
  )
}
