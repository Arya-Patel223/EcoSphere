import { motion } from 'framer-motion'
import {
  RadialBarChart, RadialBar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Leaf, Factory, Users, Shield, Trophy, TrendingUp,
  AlertTriangle, CheckCircle2, Clock, ArrowRight, Zap,
  Target, Activity, BarChart3,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatsCard } from '@/components/shared/StatsCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { SmartInsights } from '@/components/ai/SmartInsights'
import { AskAIButton, HoverInsight, ExplainIcon } from '@/components/ai/AskAIButton'
import { PageSummary } from '@/components/ai/PageSummary'
import { OnboardingChecklist } from '@/components/shared/OnboardingChecklist'

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { profile } = useAuth()
  const {
    esgScores, totalCarbonKg, carbonTrend, topEmissionSources,
    departmentScores, environmentalGoals, audits, challenges,
    complianceIssues, csrActivities, employeeParticipations,
    isLoading,
  } = useUnifiedData()

  if (isLoading) return <DashboardSkeleton />

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const orgName = profile?.full_name?.split(' ')[0] || 'User'

  // Radial chart data
  const radialData = [
    { name: 'Environmental', value: esgScores.environmental, fill: 'var(--eco)' },
    { name: 'Social', value: esgScores.social, fill: 'var(--social)' },
    { name: 'Governance', value: esgScores.governance, fill: 'var(--gov)' },
  ]

  // Radar chart data for pillar balance
  const radarData = [
    { pillar: 'Environmental', score: esgScores.environmental, fullMark: 100 },
    { pillar: 'Social', score: esgScores.social, fullMark: 100 },
    { pillar: 'Governance', score: esgScores.governance, fullMark: 100 },
  ]

  // Stacked bar chart for department breakdown
  const deptBarData = (departmentScores || []).slice(0, 6).map((d: any) => ({
    name: d.departments?.name?.split(' ')[0] || 'Dept',
    Environmental: Math.round(d.environmental_score || 0),
    Social: Math.round(d.social_score || 0),
    Governance: Math.round(d.governance_score || 0),
  }))

  // Carbon trend area chart data
  const carbonAreaData = (carbonTrend || []).map((t) => ({
    month: t.month,
    co2e: Math.round((t.co2e_kg / 1000) * 10) / 10,
  }))

  // Check for overdue goals (warning state)
  const overdueGoals = (environmentalGoals || []).filter((g: any) => {
    if (g.status !== 'active') return false
    return new Date(g.target_date) < new Date()
  })

  const openCompliance = (complianceIssues || []).filter((c: any) => c.status !== 'resolved')
  const overdueCompliance = openCompliance.filter((c: any) => new Date(c.due_date) < new Date())
  const activeChallenges = (challenges || []).filter((c: any) => c.status === 'active')
  const approvedParticipations = (employeeParticipations || []).filter((p: any) => p.approval_status === 'approved')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{greeting()}, {orgName} 👋</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Here's what's happening with your ESG performance today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/reports">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Reports
            </Button>
          </Link>
          <Link to="/environmental">
            <Button size="sm">
              <Leaf className="h-4 w-4 mr-2" />
              Log Emission
            </Button>
          </Link>
        </div>
      </div>

      {/* AI Smart Insights */}
      <SmartInsights />

      <OnboardingChecklist />

      {/* ESG Score Overview with Radial Chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          {/* Overall Score */}
          <div className="flex flex-col items-center lg:items-start gap-2 lg:border-r lg:border-border lg:pr-8">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Overall ESG Score</p>
              <ExplainIcon prompt="Explain why our overall ESG score is at its current value. What factors contributed to it?" />
            </div>
            <div className="flex items-end gap-3">
              <span className="text-5xl font-bold text-foreground">{esgScores.overall}</span>
              <div className="flex flex-col items-start pb-1">
                <span className="text-sm text-muted-foreground">/ 100</span>
                <span className="flex items-center gap-1 text-xs text-success font-medium">
                  <TrendingUp className="h-3 w-3" /> Live
                </span>
              </div>
            </div>
            <div className={cn(
              'flex items-center gap-1.5 rounded-full px-3 py-1',
              esgScores.overall >= 70 ? 'bg-success/10' : 'glossy-alert'
            )}>
              <CheckCircle2 className={cn('h-3.5 w-3.5', esgScores.overall >= 70 ? 'text-success' : 'text-alert-foreground')} />
              <span className={cn('text-xs font-semibold', esgScores.overall >= 70 ? 'text-success' : 'text-alert-foreground')}>
                {esgScores.overall >= 70 ? 'Good Standing' : 'Needs Attention'}
              </span>
            </div>
            <AskAIButton prompt="Explain why our ESG score changed this month. Analyze the environmental, social, and governance components." label="✨ Ask EcoSphere AI" />
          </div>

          {/* Radial Chart */}
          <div className="flex-1 flex items-center justify-center">
            <div className="h-52 w-full max-w-sm">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart data={radialData} innerRadius="30%" outerRadius="100%" startAngle={90} endAngle={-270}>
                  <RadialBar background dataKey="value" cornerRadius={8} />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '12px' }}
                    formatter={(v: any) => [`${v}`, 'Score']}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="lg:border-l lg:border-border lg:pl-8 grid grid-cols-2 lg:grid-cols-1 gap-3">
            {[
              { label: 'Carbon (t CO₂e)', value: (totalCarbonKg / 1000).toFixed(1), icon: Factory, color: 'text-eco', prompt: 'Explain the carbon emissions metric.' },
              { label: 'Participation', value: `${approvedParticipations.length}`, icon: Users, color: 'text-social', prompt: 'What contributed most to the participation score?' },
              { label: 'Open Issues', value: `${openCompliance.length}`, icon: Shield, color: openCompliance.length > 3 ? 'text-alert' : 'text-gov', prompt: 'Explain compliance risks.' },
              { label: 'Active Challenges', value: `${activeChallenges.length}`, icon: Trophy, color: 'text-warning-foreground', prompt: 'Show top challenges and their progress.' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 group">
                <item.icon className={cn('h-4 w-4', item.color)} />
                <div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    {item.label}
                    <ExplainIcon prompt={item.prompt} className="opacity-0 group-hover:opacity-100" />
                  </p>
                  <p className="text-sm font-bold">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Charts Row: Area + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Carbon Emissions Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Carbon Emissions Trend</h3>
              <p className="text-xs text-muted-foreground">Monthly CO₂e (tonnes) · Live Data</p>
            </div>
            <AskAIButton prompt="Analyze this carbon trend. What are the key changes and what's driving them?" variant="icon" label="Ask AI about this trend" />
          </div>
          <HoverInsight prompt="Analyze this carbon emissions trend chart." className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={carbonAreaData}>
                <defs>
                  <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--eco)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--eco)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}t`} />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }}
                  formatter={(v: any) => [`${v} tonnes`, 'CO₂e']}
                />
                <Area type="monotone" dataKey="co2e" stroke="var(--eco)" strokeWidth={2}
                  fill="url(#co2Grad)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </HoverInsight>
        </motion.div>

        {/* ESG Pillar Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold">ESG Pillar Balance</h3>
            <p className="text-xs text-muted-foreground">Score distribution across pillars</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="pillar" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }} />
                <Radar name="Score" dataKey="score" stroke="var(--social)" fill="var(--social)" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '12px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Stacked Bar Chart + Department Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Department Stacked Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold">Department ESG Breakdown</h3>
            <p className="text-xs text-muted-foreground">Stacked scores by pillar</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptBarData} barGap={2} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 300]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '11px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Environmental" stackId="a" fill="var(--eco)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Social" stackId="a" fill="var(--social)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Governance" stackId="a" fill="var(--gov)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Rankings */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Department Rankings</h3>
              <p className="text-xs text-muted-foreground">ESG performance</p>
            </div>
            <Link to="/reports" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {(departmentScores || []).slice(0, 5).map((dept: any, i: number) => {
              const score = dept.total_score || 0
              const isLow = score < 50
              return (
                <div key={dept.id} className="flex items-center gap-3">
                  <div className={cn(
                    'flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    i === 0 ? 'bg-yellow-100 text-yellow-700' :
                      i === 1 ? 'bg-slate-100 text-slate-600' :
                        i === 2 ? 'bg-orange-100 text-orange-700' :
                          'bg-muted text-muted-foreground'
                  )}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium truncate">{dept.departments?.name}</span>
                      <span className="text-xs font-bold ml-2">{score.toFixed(1)}</span>
                    </div>
                    <div className={cn('h-1.5 rounded-full overflow-hidden', isLow && 'glossy-alert')}>
                      {!isLow && <Progress value={score} className="h-1.5" />}
                      {isLow && <div className="h-1.5 rounded-full bg-white/30" style={{ width: `${score}%` }} />}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Goals + Audits + Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Environmental Goals */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Environmental Goals</h3>
              <p className="text-xs text-muted-foreground">Active targets</p>
            </div>
            <Link to="/environmental" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-4">
            {(environmentalGoals || []).filter((g: any) => g.status === 'active').slice(0, 4).map((goal: any) => {
              const progress = goal.baseline_value
                ? Math.min(100, Math.max(0, ((goal.baseline_value - (goal.baseline_value * 0.85)) / (goal.baseline_value - goal.target_value)) * 100))
                : 45
              const isOverdue = new Date(goal.target_date) < new Date()
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium line-clamp-1">{goal.metric_name}</span>
                    <span className={cn('text-xs ml-2', isOverdue ? 'text-alert font-bold' : 'text-muted-foreground')}>
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <div className={cn('h-1.5 rounded-full overflow-hidden', isOverdue && 'glossy-alert')}>
                    {!isOverdue && <Progress value={progress} className="h-1.5" />}
                    {isOverdue && <div className="h-1.5 rounded-full bg-white/30" style={{ width: `${progress}%` }} />}
                  </div>
                  <p className={cn('mt-1 text-[10px]', isOverdue ? 'text-alert font-medium' : 'text-muted-foreground')}>
                    Target: {goal.target_value} · {isOverdue ? 'OVERDUE' : `Due ${new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`}
                  </p>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Recent Audits */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Recent Audits</h3>
              <p className="text-xs text-muted-foreground">Governance oversight</p>
            </div>
            <Link to="/governance" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {(audits || []).slice(0, 4).map((audit: any) => (
              <div key={audit.id} className="flex items-start gap-3">
                <div className={cn(
                  'mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full',
                  audit.status === 'completed' ? 'bg-success/10' :
                    audit.status === 'in_progress' ? 'bg-social/10' :
                      'bg-muted'
                )}>
                  {audit.status === 'completed' ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> :
                    audit.status === 'in_progress' ? <Activity className="h-3.5 w-3.5 text-social" /> :
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium line-clamp-1">{audit.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(audit.scheduled_date).toLocaleDateString()} · {audit.auditor || 'Internal'}
                  </p>
                </div>
                <StatusBadge status={audit.status} className="text-[10px]" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Active Challenges */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Active Challenges</h3>
              <p className="text-xs text-muted-foreground">Gamification progress</p>
            </div>
            <Link to="/gamification" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {activeChallenges.slice(0, 4).map((challenge: any) => (
              <div key={challenge.id} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-eco/10">
                  <Zap className="h-3.5 w-3.5 text-eco" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium line-clamp-1">{challenge.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground">{challenge.xp} XP</span>
                    <StatusBadge status={challenge.difficulty} className="text-[10px]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Link to="/gamification">
            <Button variant="outline" size="sm" className="w-full mt-4 text-xs">
              <Target className="h-3.5 w-3.5 mr-2" />
              Join a Challenge
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-xl border border-border bg-card p-5 shadow-sm"
      >
        <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Log Carbon', icon: Factory, href: '/environmental', color: 'text-eco' },
            { label: 'New CSR Activity', icon: Users, href: '/social', color: 'text-social' },
            { label: 'View Policies', icon: Shield, href: '/governance', color: 'text-gov' },
            { label: 'Join Challenge', icon: Trophy, href: '/gamification', color: 'text-warning-foreground' },
            { label: 'Generate Report', icon: BarChart3, href: '/reports', color: 'text-social' },
            { label: 'Manage Goals', icon: Target, href: '/environmental', color: 'text-eco' },
          ].map((action) => (
            <Link key={action.label} to={action.href}>
              <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-muted/30 p-4 text-center hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer card-hover">
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-background border border-border', action.color)}>
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium text-foreground">{action.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Alert Banner for overdue items */}
      {overdueCompliance.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glossy-alert flex items-start gap-3 rounded-xl p-4"
        >
          <AlertTriangle className="h-5 w-5 text-white flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">{overdueCompliance.length} compliance issue{overdueCompliance.length > 1 ? 's' : ''} overdue</p>
            <p className="text-xs text-white/80 mt-0.5">
              {overdueCompliance[0]?.description || 'Action required immediately.'}
            </p>
          </div>
          <Link to="/governance">
            <Button variant="outline" size="sm" className="text-xs border-white/30 text-white hover:bg-white/10">
              Review Now
            </Button>
          </Link>
        </motion.div>
      )}

      {/* AI Page Summary */}
      <PageSummary page="/dashboard" />
    </div>
  )
}
