import { useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UserPlus, Building2, SlidersHorizontal, CheckCircle2, Eye, EyeOff,
  ArrowRight, ArrowLeft, Loader2, Upload, Leaf, Users, Shield, Scale,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { useSubscription, PLANS } from '@/contexts/SubscriptionContext'
import { EcoSphereLogo } from '@/components/shared/EcoSphereLogo'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const STEPS = [
  { id: 1, title: 'Create Account', icon: UserPlus },
  { id: 2, title: 'Organization', icon: Building2 },
  { id: 3, title: 'Preferences', icon: SlidersHorizontal },
  { id: 4, title: 'Review', icon: CheckCircle2 },
]

const INDUSTRIES = ['Technology', 'Manufacturing', 'Healthcare', 'Finance', 'Retail', 'Education', 'Energy', 'Construction', 'Agriculture', 'Other']
const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+']
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Australia', 'Canada', 'Singapore', 'Germany', 'UAE', 'Other']
const TIMEZONES = ['Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Australia/Sydney', 'Asia/Singapore', 'Asia/Dubai', 'Europe/Berlin']
const ESG_FOCUSES = [
  { id: 'environmental', label: 'Environmental', icon: Leaf, color: 'text-chart-1' },
  { id: 'social', label: 'Social', icon: Users, color: 'text-chart-2' },
  { id: 'governance', label: 'Governance', icon: Shield, color: 'text-chart-3' },
  { id: 'balanced', label: 'Balanced', icon: Scale, color: 'text-chart-4' },
]

interface FormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  companyName: string
  industry: string
  companySize: string
  country: string
  timezone: string
  website: string
  gstNumber: string
  logoUrl: string
  esgFocus: string
  emissionTracking: boolean
  gamification: boolean
  notifications: boolean
  aiCopilot: boolean
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { signUp } = useAuth()
  const { selectedPlan, billingCycle, selectedPlanConfig } = useSubscription()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const planParam = searchParams.get('plan')
  const currentPlan = planParam === 'enterprise' ? PLANS.find(p => p.id === 'enterprise') : selectedPlanConfig

  const [form, setForm] = useState<FormData>({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    companyName: '', industry: 'Technology', companySize: '1-10', country: 'India',
    timezone: 'Asia/Kolkata', website: '', gstNumber: '', logoUrl: '',
    esgFocus: 'balanced', emissionTracking: true, gamification: true,
    notifications: true, aiCopilot: true,
  })

  const update = (key: keyof FormData, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  const validateStep = (): string | null => {
    if (step === 1) {
      if (!form.firstName.trim() || !form.lastName.trim()) return 'Please enter your name'
      if (!form.email.trim()) return 'Please enter your email'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email'
      if (form.password.length < 8) return 'Password must be at least 8 characters'
      if (form.password !== form.confirmPassword) return 'Passwords do not match'
    }
    if (step === 2) {
      if (!form.companyName.trim()) return 'Please enter your company name'
    }
    return null
  }

  const handleNext = () => {
    const error = validateStep()
    if (error) { toast.error(error); return }
    if (step < 4) setStep(step + 1)
  }

  const handleBack = () => { if (step > 1) setStep(step - 1) }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Logo must be under 2MB'); return }
    setLogoFile(file)
    const reader = new FileReader()
    reader.onloadend = () => update('logoUrl', reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleCreateOrg = async () => {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { toast.error('Session not found'); return }

      const plan = planParam === 'enterprise' ? 'enterprise' : selectedPlan
      const trialStart = plan === 'professional' ? new Date().toISOString() : null
      const trialEnd = plan === 'professional'
        ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
        : null

      const { data: org, error: orgError } = await supabase.from('organizations').insert({
        name: form.companyName,
        industry: form.industry,
        company_size: form.companySize,
        country: form.country,
        timezone: form.timezone,
        website: form.website || null,
        gst_number: form.gstNumber || null,
        logo_url: form.logoUrl || null,
        selected_plan: plan,
        billing_cycle: billingCycle,
        trial_start: trialStart,
        trial_end: trialEnd,
        esg_focus: form.esgFocus,
        emission_tracking_enabled: form.emissionTracking,
        gamification_enabled: form.gamification,
        notifications_enabled: form.notifications,
        ai_copilot_enabled: form.aiCopilot,
        onboarding_completed: false,
        onboarding_step: 0,
        created_by: session.user.id,
      }).select().single()

      if (orgError) throw orgError

      const { error: profileError } = await supabase.from('profiles')
        .update({ organization_id: org.id, role: 'admin' })
        .eq('id', session.user.id)
      if (profileError) throw profileError

      toast.success('Organization created!')
      navigate('/onboarding')
    } catch (err: any) {
      toast.error(err.message || 'Failed to create organization')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const fullName = `${form.firstName} ${form.lastName}`.trim()
      const plan = planParam === 'enterprise' ? 'enterprise' : selectedPlan
      const { error, needsConfirmation } = await signUp(form.email, form.password, fullName, 'admin')

      if (error) { toast.error(String(error)); return }

      if (needsConfirmation) {
        toast.success('Account created! Please check your email to verify.')
        sessionStorage.setItem('pendingOrgSetup', JSON.stringify({
          companyName: form.companyName, industry: form.industry, companySize: form.companySize,
          country: form.country, timezone: form.timezone, website: form.website,
          gstNumber: form.gstNumber, logoUrl: form.logoUrl, esgFocus: form.esgFocus,
          emissionTracking: form.emissionTracking, gamification: form.gamification,
          notifications: form.notifications, aiCopilot: form.aiCopilot, plan, billingCycle,
        }))
        navigate('/login?verify=true')
        return
      }

      await handleCreateOrg()
    } catch (err: any) {
      toast.error(err.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button onClick={() => navigate('/')}><EcoSphereLogo size={28} /></button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Sign In</Button>
        </div>
      </nav>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Progress */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all',
                step >= s.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-muted text-muted-foreground'
              )}>
                {step > s.id ? <CheckCircle2 className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('h-0.5 w-12 transition-colors md:w-20', step > s.id ? 'bg-primary' : 'bg-border')} />
              )}
            </div>
          ))}
        </div>
        <div className="mb-6 text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Step {step} of {STEPS.length}</p>
          <h1 className="mt-1 text-xl font-bold">{STEPS[step - 1].title}</h1>
        </div>

        <Card className="border-border/40 shadow-sm">
          <CardContent className="pt-6">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" value={form.firstName} onChange={e => update('firstName', e.target.value)} placeholder="John" className="mt-1" /></div>
                    <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" value={form.lastName} onChange={e => update('lastName', e.target.value)} placeholder="Doe" className="mt-1" /></div>
                  </div>
                  <div><Label htmlFor="email">Work Email</Label><Input id="email" type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="john@company.com" className="mt-1" /></div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative mt-1">
                      <Input id="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)} placeholder="Min 8 characters" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative mt-1">
                      <Input id="confirmPassword" type={showConfirm ? 'text' : 'password'} value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} placeholder="Re-enter password" />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div><Label htmlFor="companyName">Company Name</Label><Input id="companyName" value={form.companyName} onChange={e => update('companyName', e.target.value)} placeholder="Acme Corp" className="mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Industry</Label><Select value={form.industry} onValueChange={v => update('industry', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent></Select></div>
                    <div><Label>Company Size</Label><Select value={form.companySize} onValueChange={v => update('companySize', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{COMPANY_SIZES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Country</Label><Select value={form.country} onValueChange={v => update('country', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                    <div><Label>Timezone</Label><Select value={form.timezone} onValueChange={v => update('timezone', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{TIMEZONES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <div><Label htmlFor="website">Company Website</Label><Input id="website" value={form.website} onChange={e => update('website', e.target.value)} placeholder="https://acme.com" className="mt-1" /></div>
                  <div><Label htmlFor="gst">GST Number (optional)</Label><Input id="gst" value={form.gstNumber} onChange={e => update('gstNumber', e.target.value)} placeholder="22AAAAA0000A1Z5" className="mt-1" /></div>
                  <div>
                    <Label>Company Logo</Label>
                    <div className="mt-1 flex items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-2 border-border bg-muted">
                        {form.logoUrl ? <img src={form.logoUrl} alt="Logo" className="h-full w-full object-cover" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
                      </div>
                      <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>Upload Logo</Button>
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div>
                    <Label>Primary ESG Focus</Label>
                    <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
                      {ESG_FOCUSES.map(f => (
                        <button key={f.id} onClick={() => update('esgFocus', f.id)} className={cn('flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all', form.esgFocus === f.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/20')}>
                          <f.icon className={cn('h-6 w-6', f.color)} />
                          <span className="text-xs font-medium">{f.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { key: 'emissionTracking', label: 'Emission Tracking', desc: 'Track carbon emissions across departments' },
                      { key: 'gamification', label: 'Gamification', desc: 'Enable challenges, badges, and rewards' },
                      { key: 'notifications', label: 'Notifications', desc: 'Receive in-app and email alerts' },
                      { key: 'aiCopilot', label: 'AI Copilot', desc: 'Enable AI-powered sustainability insights' },
                    ].map(pref => (
                      <div key={pref.key} className="flex items-center justify-between rounded-xl border border-border/40 px-4 py-3">
                        <div><p className="text-sm font-medium">{pref.label}</p><p className="text-xs text-muted-foreground">{pref.desc}</p></div>
                        <Switch checked={form[pref.key as keyof FormData] as boolean} onCheckedChange={v => update(pref.key as keyof FormData, v)} />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="rounded-xl border border-border/40 bg-muted/30 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-medium uppercase text-muted-foreground">Selected Plan</span>
                      <Badge className={currentPlan?.popular ? 'bg-primary text-primary-foreground' : ''}>{currentPlan?.name || 'Starter'}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {currentPlan?.description}
                      {currentPlan?.id === 'professional' && billingCycle === 'yearly' && ' · ₹19,999/year'}
                      {currentPlan?.id === 'professional' && billingCycle === 'monthly' && ' · ₹1,999/month'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Company', value: form.companyName },
                      { label: 'Industry', value: form.industry },
                      { label: 'Admin', value: `${form.firstName} ${form.lastName}` },
                      { label: 'Email', value: form.email },
                      { label: 'Country', value: form.country },
                      { label: 'ESG Focus', value: form.esgFocus },
                    ].map(item => (
                      <div key={item.label} className="rounded-lg border border-border/40 px-3 py-2">
                        <p className="text-[10px] font-medium uppercase text-muted-foreground">{item.label}</p>
                        <p className="mt-0.5 truncate text-sm font-medium">{item.value || '—'}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.emissionTracking && <Badge variant="outline" className="gap-1"><Leaf className="h-3 w-3" /> Emissions</Badge>}
                    {form.gamification && <Badge variant="outline" className="gap-1"><CheckCircle2 className="h-3 w-3" /> Gamification</Badge>}
                    {form.notifications && <Badge variant="outline" className="gap-1">Notifications</Badge>}
                    {form.aiCopilot && <Badge variant="outline" className="gap-1">AI Copilot</Badge>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between">
              <Button variant="ghost" onClick={handleBack} disabled={step === 1 || loading}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
              {step < 4 ? (
                <Button onClick={handleNext}>Continue <ArrowRight className="ml-2 h-4 w-4" /></Button>
              ) : (
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                  Create Organization
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
