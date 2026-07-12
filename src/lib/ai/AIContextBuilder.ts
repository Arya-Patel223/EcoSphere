import { supabase } from '@/lib/supabase'

export interface ESGContext {
  organization: {
    name: string
    esg_weight_environmental: number
    esg_weight_social: number
    esg_weight_governance: number
  } | null
  overallESG: number
  environmentalScore: number
  socialScore: number
  governanceScore: number
  departmentScores: Array<{
    department_name: string
    department_code: string
    environmental_score: number
    social_score: number
    governance_score: number
    total_score: number
  }>
  carbonTrend: Array<{
    month: string
    co2e_kg: number
    source_type: string
  }>
  totalCarbonKg: number
  topEmissionSources: Array<{ source_type: string; total_kg: number; percentage: number }>
  goals: Array<{
    metric_name: string
    target_value: number
    baseline_value: number | null
    target_date: string
    status: string
    department_name: string | null
    progress_percent: number
  }>
  openComplianceIssues: Array<{
    severity: string
    description: string
    due_date: string
    status: string
  }>
  totalComplianceIssues: number
  overdueComplianceIssues: number
  employeeParticipation: {
    total_participations: number
    approved: number
    pending: number
    rejected: number
    total_points_earned: number
  }
  challengeActivity: {
    total_challenges: number
    active_challenges: number
    total_participations: number
    completed: number
    in_progress: number
    total_xp_awarded: number
  }
  topDepartments: Array<{ name: string; score: number }>
  lowestDepartments: Array<{ name: string; score: number }>
  trainingCompletion: {
    total_records: number
    completed: number
    in_progress: number
    assigned: number
    completion_rate: number
  }
  policies: {
    total: number
    published: number
    draft: number
    archived: number
  }
  audits: {
    total: number
    completed: number
    in_progress: number
    scheduled: number
    overdue: number
  }
  csrActivities: {
    total: number
    active: number
    completed: number
  }
  notifications: {
    total: number
    unread: number
  }
  recentCarbonTransactions: Array<{
    source_type: string
    co2e_kg: number
    transaction_date: string
    notes: string | null
  }>
}

const ORG_ID = '00000000-0000-0000-0000-000000000001'

export async function buildESGContext(): Promise<ESGContext> {
  const [
    orgResult,
    deptScoresResult,
    carbonResult,
    goalsResult,
    complianceResult,
    empPartResult,
    challengePartResult,
    challengesResult,
    trainingResult,
    policiesResult,
    auditsResult,
    csrResult,
    notificationsResult,
  ] = await Promise.all([
    supabase.from('organizations').select('*').eq('id', ORG_ID).maybeSingle(),
    supabase.from('department_scores').select('*, departments(name, code)').eq('organization_id', ORG_ID).order('total_score', { ascending: false }),
    supabase.from('carbon_transactions').select('co2e_kg, transaction_date, source_type, notes').eq('organization_id', ORG_ID).order('transaction_date', { ascending: true }).limit(200),
    supabase.from('environmental_goals').select('*, departments(name)').eq('organization_id', ORG_ID),
    supabase.from('compliance_issues').select('severity, description, due_date, status').eq('organization_id', ORG_ID),
    supabase.from('employee_participations').select('approval_status, points_earned').eq('organization_id', ORG_ID),
    supabase.from('challenge_participations').select('approval, xp_awarded, progress').eq('organization_id', ORG_ID),
    supabase.from('challenges').select('status').eq('organization_id', ORG_ID),
    supabase.from('training_records').select('status').eq('organization_id', ORG_ID),
    supabase.from('esg_policies').select('status').eq('organization_id', ORG_ID),
    supabase.from('audits').select('status, scheduled_date').eq('organization_id', ORG_ID),
    supabase.from('csr_activities').select('status').eq('organization_id', ORG_ID),
    supabase.from('notifications').select('read_at').eq('recipient_id', _getUserId()),
  ])

  const org = orgResult.data
  const deptScores = deptScoresResult.data || []
  const carbonTxns = carbonResult.data || []
  const goals = goalsResult.data || []
  const compliance = complianceResult.data || []
  const empParts = empPartResult.data || []
  const challengeParts = challengePartResult.data || []
  const challenges = challengesResult.data || []
  const training = trainingResult.data || []
  const policies = policiesResult.data || []
  const audits = auditsResult.data || []
  const csr = csrResult.data || []
  const notifications = notificationsResult.data || []

  // Calculate ESG scores from department averages
  const envScores = deptScores.map((d: any) => d.environmental_score).filter(Boolean)
  const socScores = deptScores.map((d: any) => d.social_score).filter(Boolean)
  const govScores = deptScores.map((d: any) => d.governance_score).filter(Boolean)

  const environmentalScore = envScores.length ? Math.round(envScores.reduce((a: number, b: number) => a + b, 0) / envScores.length) : 0
  const socialScore = socScores.length ? Math.round(socScores.reduce((a: number, b: number) => a + b, 0) / socScores.length) : 0
  const governanceScore = govScores.length ? Math.round(govScores.reduce((a: number, b: number) => a + b, 0) / govScores.length) : 0

  const weights = org
    ? { e: org.esg_weight_environmental / 100, s: org.esg_weight_social / 100, g: org.esg_weight_governance / 100 }
    : { e: 0.4, s: 0.3, g: 0.3 }
  const overallESG = Math.round((environmentalScore * weights.e + socialScore * weights.s + governanceScore * weights.g) * 10) / 10

  // Carbon trend by month
  const carbonByMonth: Record<string, number> = {}
  const carbonBySource: Record<string, number> = {}
  let totalCarbonKg = 0
  for (const t of carbonTxns as any[]) {
    const monthKey = new Date(t.transaction_date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    carbonByMonth[monthKey] = (carbonByMonth[monthKey] || 0) + t.co2e_kg
    carbonBySource[t.source_type] = (carbonBySource[t.source_type] || 0) + t.co2e_kg
    totalCarbonKg += t.co2e_kg
  }

  const carbonTrend = Object.entries(carbonByMonth).map(([month, co2e_kg]) => ({
    month,
    co2e_kg: Math.round(co2e_kg * 100) / 100,
    source_type: 'all',
  }))

  const topEmissionSources = Object.entries(carbonBySource)
    .map(([source_type, total_kg]) => ({
      source_type,
      total_kg: Math.round(total_kg * 100) / 100,
      percentage: totalCarbonKg > 0 ? Math.round((total_kg / totalCarbonKg) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.total_kg - a.total_kg)

  // Goal progress
  const goalsData = goals.map((g: any) => {
    let progress = 0
    if (g.baseline_value != null && g.target_value != null) {
      if (g.baseline_value > g.target_value) {
        // Reduction goal
        const currentVal = g.baseline_value * 0.85
        progress = Math.round(((g.baseline_value - currentVal) / (g.baseline_value - g.target_value)) * 100)
      } else {
        const currentVal = g.baseline_value ?? 0
        progress = Math.round((currentVal / g.target_value) * 100)
      }
    }
    return {
      metric_name: g.metric_name,
      target_value: g.target_value,
      baseline_value: g.baseline_value,
      target_date: g.target_date,
      status: g.status,
      department_name: g.departments?.name || null,
      progress_percent: Math.min(100, Math.max(0, progress)),
    }
  })

  // Compliance
  const now = new Date()
  const overdueCompliance = compliance.filter((c: any) =>
    c.status !== 'resolved' && c.status !== 'closed' && new Date(c.due_date) < now
  ).length

  // Employee participation
  const empApproved = empParts.filter((p: any) => p.approval_status === 'approved').length
  const empPending = empParts.filter((p: any) => p.approval_status === 'pending').length
  const empRejected = empParts.filter((p: any) => p.approval_status === 'rejected').length
  const totalPoints = empParts.reduce((sum: number, p: any) => sum + (p.points_earned || 0), 0)

  // Challenge activity
  const activeChallenges = challenges.filter((c: any) => c.status === 'active').length
  const chCompleted = challengeParts.filter((c: any) => c.approval === 'approved').length
  const chInProgress = challengeParts.filter((c: any) => c.approval === 'pending').length
  const totalXp = challengeParts.reduce((sum: number, c: any) => sum + (c.xp_awarded || 0), 0)

  // Training
  const trCompleted = training.filter((t: any) => t.status === 'completed').length
  const trInProgress = training.filter((t: any) => t.status === 'in_progress').length
  const trAssigned = training.filter((t: any) => t.status === 'assigned').length
  const completionRate = training.length > 0 ? Math.round((trCompleted / training.length) * 100) : 0

  // Policies
  const polPublished = policies.filter((p: any) => p.status === 'published').length
  const polDraft = policies.filter((p: any) => p.status === 'draft').length
  const polArchived = policies.filter((p: any) => p.status === 'archived').length

  // Audits
  const audCompleted = audits.filter((a: any) => a.status === 'completed').length
  const audInProgress = audits.filter((a: any) => a.status === 'in_progress').length
  const audScheduled = audits.filter((a: any) => a.status === 'scheduled').length
  const audOverdue = audits.filter((a: any) =>
    a.status !== 'completed' && new Date(a.scheduled_date) < now
  ).length

  // CSR
  const csrActive = csr.filter((c: any) => c.status === 'active').length
  const csrCompleted = csr.filter((c: any) => c.status === 'completed').length

  // Notifications
  const unreadNotif = notifications.filter((n: any) => !n.read_at).length

  // Top/lowest departments
  const sortedDepts = [...deptScores].sort((a: any, b: any) => b.total_score - a.total_score)
  const topDepartments = sortedDepts.slice(0, 3).map((d: any) => ({
    name: d.departments?.name || 'Unknown',
    score: Math.round(d.total_score * 10) / 10,
  }))
  const lowestDepartments = sortedDepts.slice(-3).reverse().map((d: any) => ({
    name: d.departments?.name || 'Unknown',
    score: Math.round(d.total_score * 10) / 10,
  }))

  // Recent carbon transactions
  const recentCarbon = [...carbonTxns].slice(-10).reverse().map((t: any) => ({
    source_type: t.source_type,
    co2e_kg: t.co2e_kg,
    transaction_date: t.transaction_date,
    notes: t.notes,
  }))

  return {
    organization: org ? {
      name: org.name,
      esg_weight_environmental: org.esg_weight_environmental,
      esg_weight_social: org.esg_weight_social,
      esg_weight_governance: org.esg_weight_governance,
    } : null,
    overallESG,
    environmentalScore,
    socialScore,
    governanceScore,
    departmentScores: deptScores.map((d: any) => ({
      department_name: d.departments?.name || 'Unknown',
      department_code: d.departments?.code || '',
      environmental_score: d.environmental_score,
      social_score: d.social_score,
      governance_score: d.governance_score,
      total_score: d.total_score,
    })),
    carbonTrend,
    totalCarbonKg: Math.round(totalCarbonKg * 100) / 100,
    topEmissionSources,
    goals: goalsData,
    openComplianceIssues: compliance.filter((c: any) => c.status !== 'resolved' && c.status !== 'closed').map((c: any) => ({
      severity: c.severity,
      description: c.description,
      due_date: c.due_date,
      status: c.status,
    })),
    totalComplianceIssues: compliance.length,
    overdueComplianceIssues: overdueCompliance,
    employeeParticipation: {
      total_participations: empParts.length,
      approved: empApproved,
      pending: empPending,
      rejected: empRejected,
      total_points_earned: totalPoints,
    },
    challengeActivity: {
      total_challenges: challenges.length,
      active_challenges: activeChallenges,
      total_participations: challengeParts.length,
      completed: chCompleted,
      in_progress: chInProgress,
      total_xp_awarded: totalXp,
    },
    topDepartments,
    lowestDepartments,
    trainingCompletion: {
      total_records: training.length,
      completed: trCompleted,
      in_progress: trInProgress,
      assigned: trAssigned,
      completion_rate: completionRate,
    },
    policies: {
      total: policies.length,
      published: polPublished,
      draft: polDraft,
      archived: polArchived,
    },
    audits: {
      total: audits.length,
      completed: audCompleted,
      in_progress: audInProgress,
      scheduled: audScheduled,
      overdue: audOverdue,
    },
    csrActivities: {
      total: csr.length,
      active: csrActive,
      completed: csrCompleted,
    },
    notifications: {
      total: notifications.length,
      unread: unreadNotif,
    },
    recentCarbonTransactions: recentCarbon,
  }
}

function _getUserId(): string {
  try {
    const session = JSON.parse(localStorage.getItem('sb-antzqzbezgeaxvsejroz-auth-token') || '{}')
    return session?.user?.id || ''
  } catch {
    return ''
  }
}
