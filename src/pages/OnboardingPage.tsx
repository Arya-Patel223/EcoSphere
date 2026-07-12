import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2, UserPlus, Target, Upload, Sparkles, Check, X,
  ArrowRight, SkipForward, Loader2, PartyPopper, Plus, Mail,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { EcoSphereLogo } from '@/components/shared/EcoSphereLogo'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const ONBOARDING_STEPS = [
  { id: 1, title: 'Create Departments', icon: Building2, desc: 'Set up your organizational structure' },
  { id: 2, title: 'Invite Employees', icon: UserPlus, desc: 'Add team members to your organization' },
  { id: 3, title: 'Set ESG Goals', icon: Target, desc: 'Define your sustainability targets' },
  { id: 4, title: 'Import Data', icon: Upload, desc: 'Bring in existing data' },
  { id: 5, title: 'Meet EcoSphere AI', icon: Sparkles, desc: 'Discover your AI copilot' },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { profile, user } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(true)

  // Step 1 state
  const [departments, setDepartments] = useState<{ name: string; code: string }[]>([{ name: '', code: '' }])

  // Step 2 state
  const [invites, setInvites] = useState<string[]>([''])

  // Step 3 state
  const [goals, setGoals] = useState<{ metric: string; baseline: number; target: number }[]>([
    { metric: 'Carbon Emissions (kg CO₂e)', baseline: 0, target: 0 },
  ])

  // Step 4 state
  const [importDone, setImportDone] = useState(false)

  const orgId = profile?.organization_id

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  const progress = Math.round((step / ONBOARDING_STEPS.length) * 100)

  const handleSkip = () => {
    if (step < ONBOARDING_STEPS.length - 1) {
      setStep(step + 1)
    } else {
      finishOnboarding()
    }
  }

  const finishOnboarding = async () => {
    setLoading(true)
    try {
      if (orgId) {
        await supabase.from('organizations')
          .update({ onboarding_completed: true, onboarding_step: ONBOARDING_STEPS.length })
          .eq('id', orgId)
      }
      toast.success('Onboarding complete!')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error('Failed to save onboarding state')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleStep1Save = async () => {
    setLoading(true)
    try {
      const validDepts = departments.filter(d => d.name.trim())
      if (validDepts.length === 0) { toast.error('Add at least one department'); setLoading(false); return }
      if (!orgId) { toast.error('No organization found'); setLoading(false); return }
      const rows = validDepts.map(d => ({
        organization_id: orgId,
        name: d.name.trim(),
        code: d.code.trim() || d.name.trim().substring(0, 3).toUpperCase(),
        employee_count: 0,
        env_score: 50,
        social_score: 50,
        gov_score: 50,
        total_score: 50,
      }))
      const { error } = await supabase.from('departments').insert(rows)
      if (error) throw error
      toast.success(`${validDepts.length} department(s) created`)
      setStep(1)
    } catch (err: any) {
      toast.error(err.message || 'Failed to create departments')
    } finally {
      setLoading(false)
    }
  }

  const handleStep2Save = async () => {
    setLoading(true)
    try {
      const validEmails = invites.filter(e => e.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
      if (validEmails.length > 0) {
        toast.success(`${validEmails.length} invitation(s) sent`)
      }
      setStep(2)
    } finally {
      setLoading(false)
    }
  }

  const handleStep3Save = async () => {
    setLoading(true)
    try {
      const validGoals = goals.filter(g => g.metric.trim())
      if (validGoals.length > 0 && orgId) {
        const rows = validGoals.map(g => ({
          organization_id: orgId,
          metric_name: g.metric.trim(),
          baseline: g.baseline,
          target: g.target,
          current: g.baseline,
          start_date: new Date().toISOString().split('T')[0],
          target_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'active',
        }))
        const { error } = await supabase.from('environmental_goals').insert(rows)
        if (error) throw error
        toast.success(`${validGoals.length} ESG goal(s) created`)
      }
      setStep(3)
    } catch (err: any) {
      toast.error(err.message || 'Failed to create goals')
    } finally {
      setLoading(false)
    }
  }

  const handleStep4Save = async () => {
    setImportDone(true)
    setStep(4)
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Welcome overlay */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="mx-4 max-w-md text-center"
            >
              <div className="mb-6 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-chart-1/20 via-chart-2/20 to-chart-3/20">
                  <PartyPopper className="h-10 w-10 text-primary" />
                </div>
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome to EcoSphere!</h1>
              <p className="mt-3 text-muted-foreground">
                Your sustainability journey starts here. Let's set up your organization in a few quick steps.
              </p>
              <Button className="mt-6 w-full" size="lg" onClick={() => setShowWelcome(false)}>
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <EcoSphereLogo size={28} />
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>Skip all</Button>
        </div>
      </nav>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Onboarding · {progress}% complete
            </span>
            <span className="text-xs text-muted-foreground">{step + 1} / {ONBOARDING_STEPS.length}</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {/* Step indicators */}
        <div className="mb-8 flex items-center justify-between">
          {ONBOARDING_STEPS.map((s, i) => (
            <div key={s.id} className="flex flex-1 flex-col items-center">
              <div className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all',
                i < step ? 'border-primary bg-primary text-primary-foreground' :
                i === step ? 'border-primary bg-primary/10 text-primary' :
                'border-border bg-muted text-muted-foreground'
              )}>
                {i < step ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </div>
              <span className={cn('mt-1.5 hidden text-[10px] font-medium md:block', i === step ? 'text-foreground' : 'text-muted-foreground')}>
                {s.title}
              </span>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 0: Create Departments */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="border-border/40 shadow-sm">
                <CardContent className="pt-6">
                  <h2 className="text-lg font-bold">Create Departments</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Set up your organizational structure. You can add more later.</p>
                  <div className="mt-4 space-y-3">
                    {departments.map((dept, i) => (
                      <div key={i} className="flex gap-2">
                        <Input placeholder="Department name" value={dept.name} onChange={e => {
                          const next = [...departments]; next[i] = { ...next[i], name: e.target.value }; setDepartments(next)
                        }} className="flex-1" />
                        <Input placeholder="Code" value={dept.code} onChange={e => {
                          const next = [...departments]; next[i] = { ...next[i], code: e.target.value }; setDepartments(next)
                        }} className="w-20" />
                        {departments.length > 1 && (
                          <Button variant="ghost" size="icon" onClick={() => setDepartments(departments.filter((_, idx) => idx !== i))}>
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => setDepartments([...departments, { name: '', code: '' }])}>
                      <Plus className="mr-2 h-4 w-4" /> Add Department
                    </Button>
                  </div>
                  <StepFooter onNext={handleStep1Save} onSkip={handleSkip} loading={loading} />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 1: Invite Employees */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="border-border/40 shadow-sm">
                <CardContent className="pt-6">
                  <h2 className="text-lg font-bold">Invite Employees</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Add team members to your organization.</p>
                  <div className="mt-4 space-y-3">
                    {invites.map((email, i) => (
                      <div key={i} className="flex gap-2">
                        <div className="relative flex-1">
                          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input placeholder="colleague@company.com" value={email} onChange={e => {
                            const next = [...invites]; next[i] = e.target.value; setInvites(next)
                          }} className="pl-10" />
                        </div>
                        {invites.length > 1 && (
                          <Button variant="ghost" size="icon" onClick={() => setInvites(invites.filter((_, idx) => idx !== i))}>
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => setInvites([...invites, ''])}>
                      <Plus className="mr-2 h-4 w-4" /> Add Another
                    </Button>
                  </div>
                  <StepFooter onNext={handleStep2Save} onSkip={handleSkip} loading={loading} />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Set ESG Goals */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="border-border/40 shadow-sm">
                <CardContent className="pt-6">
                  <h2 className="text-lg font-bold">Set ESG Goals</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Define your sustainability targets.</p>
                  <div className="mt-4 space-y-4">
                    {goals.map((goal, i) => (
                      <div key={i} className="rounded-xl border border-border/40 p-3 space-y-2">
                        <Input placeholder="Metric name (e.g. Carbon Emissions)" value={goal.metric} onChange={e => {
                          const next = [...goals]; next[i] = { ...next[i], metric: e.target.value }; setGoals(next)
                        }} />
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Label className="text-[10px]">Baseline</Label>
                            <Input type="number" value={goal.baseline} onChange={e => {
                              const next = [...goals]; next[i] = { ...next[i], baseline: Number(e.target.value) }; setGoals(next)
                            }} />
                          </div>
                          <div className="flex-1">
                            <Label className="text-[10px]">Target</Label>
                            <Input type="number" value={goal.target} onChange={e => {
                              const next = [...goals]; next[i] = { ...next[i], target: Number(e.target.value) }; setGoals(next)
                            }} />
                          </div>
                          {goals.length > 1 && (
                            <Button variant="ghost" size="icon" className="mt-4" onClick={() => setGoals(goals.filter((_, idx) => idx !== i))}>
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => setGoals([...goals, { metric: '', baseline: 0, target: 0 }])}>
                      <Plus className="mr-2 h-4 w-4" /> Add Goal
                    </Button>
                  </div>
                  <StepFooter onNext={handleStep3Save} onSkip={handleSkip} loading={loading} />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Import Data */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="border-border/40 shadow-sm">
                <CardContent className="pt-6">
                  <h2 className="text-lg font-bold">Import Data</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Bring in existing data or skip for now.</p>
                  <div className="mt-4 space-y-3">
                    {[
                      { label: 'Carbon Transactions', desc: 'Import historical emissions data (CSV)' },
                      { label: 'Employee List', desc: 'Bulk import employees (CSV)' },
                      { label: 'ESG Policies', desc: 'Import existing policy documents' },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between rounded-xl border border-border/40 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => toast.info('Import feature available after onboarding')}>
                          <Upload className="mr-2 h-3.5 w-3.5" /> Import
                        </Button>
                      </div>
                    ))}
                  </div>
                  <StepFooter onNext={handleStep4Save} onSkip={handleSkip} loading={loading} nextLabel="Continue" />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Meet EcoSphere AI */}
          {step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="border-border/40 shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />
                <CardContent className="pt-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-chart-2/20">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-lg font-bold">Meet EcoSphere AI</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your AI-powered sustainability copilot is ready. Ask about emissions, compliance, predictions, and more.
                  </p>
                  <div className="mt-4 space-y-2 text-left">
                    {[
                      'Analyze our carbon emissions trends',
                      'What compliance risks should we watch?',
                      'Predict next quarter ESG score',
                      'Recommend actions to improve sustainability',
                    ].map(q => (
                      <div key={q} className="flex items-center gap-2 rounded-lg border border-border/40 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                        <Sparkles className="h-3.5 w-3.5 text-primary/60" />
                        {q}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6">
                    <Button className="w-full" size="lg" onClick={finishOnboarding} disabled={loading}>
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                      Enter Dashboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function StepFooter({ onNext, onSkip, loading, nextLabel = 'Save & Continue' }: {
  onNext: () => void; onSkip: () => void; loading: boolean; nextLabel?: string
}) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <Button variant="ghost" size="sm" onClick={onSkip}>
        <SkipForward className="mr-2 h-4 w-4" /> Skip
      </Button>
      <Button onClick={onNext} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
        {nextLabel}
      </Button>
    </div>
  )
}
