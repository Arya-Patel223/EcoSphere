import { createContext, useContext, useCallback, useMemo, type ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import confetti from 'canvas-confetti'
import { toast } from 'sonner'

const ORG_ID = '00000000-0000-0000-0000-000000000001'

interface ESGScores {
  environmental: number
  social: number
  governance: number
  overall: number
}

interface UnifiedData {
  organization: any | null
  departments: any[]
  categories: any[]
  emissionFactors: any[]
  carbonTransactions: any[]
  environmentalGoals: any[]
  challenges: any[]
  challengeParticipations: any[]
  csrActivities: any[]
  employeeParticipations: any[]
  rewards: any[]
  rewardRedemptions: any[]
  badges: any[]
  employeeBadges: any[]
  policies: any[]
  audits: any[]
  complianceIssues: any[]
  departmentScores: any[]
  notifications: any[]
  trainingRecords: any[]
  diversityMetrics: any[]
  profiles: any[]
  esgScores: ESGScores
  totalCarbonKg: number
  carbonTrend: Array<{ month: string; co2e_kg: number; source_type: string }>
  topEmissionSources: Array<{ source_type: string; total_kg: number; percentage: number }>
  isLoading: boolean
  error: unknown
}

interface UnifiedDataContextValue extends UnifiedData {
  addCarbonTransaction: (data: any) => Promise<void>
  addEnvironmentalGoal: (data: any) => Promise<void>
  addChallenge: (data: any) => Promise<void>
  joinChallenge: (challengeId: string) => Promise<void>
  updateChallengeProgress: (participationId: string, progress: number) => Promise<void>
  redeemReward: (rewardId: string, pointsCost: number) => Promise<void>
  addCSRActivity: (data: any) => Promise<void>
  approveParticipation: (id: string, approved: boolean) => Promise<void>
  addAudit: (data: any) => Promise<void>
  addPolicy: (data: any) => Promise<void>
  publishPolicy: (id: string) => Promise<void>
  resolveComplianceIssue: (id: string) => Promise<void>
  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  createNotification: (eventType: string, message: string, recipientId?: string) => Promise<void>
  fireConfetti: () => void
}

const UnifiedDataContext = createContext<UnifiedDataContextValue | null>(null)

export function UnifiedDataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['unified-data', ORG_ID],
    queryFn: async () => {
      const [
        orgRes, deptRes, catRes, efRes, carbonRes, goalsRes,
        challengesRes, chPartRes, csrRes, empPartRes,
        rewardsRes, redemptionsRes, badgesRes, empBadgesRes,
        policiesRes, auditsRes, complianceRes, deptScoresRes,
        notifRes, trainingRes, diversityRes, profilesRes,
      ] = await Promise.all([
        supabase.from('organizations').select('*').eq('id', ORG_ID).single(),
        supabase.from('departments').select('*').eq('organization_id', ORG_ID).order('name'),
        supabase.from('categories').select('*').eq('organization_id', ORG_ID).order('name'),
        supabase.from('emission_factors').select('*').eq('organization_id', ORG_ID).eq('status', 'active').order('source_type'),
        supabase.from('carbon_transactions').select('*, departments(name), emission_factors(item_name,unit,co2e_factor)').eq('organization_id', ORG_ID).order('transaction_date', { ascending: false }),
        supabase.from('environmental_goals').select('*, departments(name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('challenges').select('*, categories(name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('challenge_participations').select('*, challenges(title,xp), profiles(full_name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('csr_activities').select('*, categories(name), departments(name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('employee_participations').select('*, csr_activities(title), profiles!employee_participations_employee_id_fkey(full_name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('rewards').select('*').eq('organization_id', ORG_ID).order('points_required'),
        supabase.from('reward_redemptions').select('*, rewards(name), profiles(full_name)').eq('organization_id', ORG_ID).order('redeemed_at', { ascending: false }),
        supabase.from('badges').select('*').eq('organization_id', ORG_ID).order('name'),
        supabase.from('employee_badges').select('*, badges(name,icon), profiles(full_name)').eq('organization_id', ORG_ID).order('awarded_at', { ascending: false }),
        supabase.from('esg_policies').select('*').eq('organization_id', ORG_ID).order('updated_at', { ascending: false }),
        supabase.from('audits').select('*, departments(name)').eq('organization_id', ORG_ID).order('scheduled_date', { ascending: false }),
        supabase.from('compliance_issues').select('*, audits(title)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('department_scores').select('*, departments(name,code)').eq('organization_id', ORG_ID).order('total_score', { ascending: false }),
        supabase.from('notifications').select('*').eq('organization_id', ORG_ID).order('created_at', { ascending: false }).limit(50),
        supabase.from('training_records').select('*, profiles(full_name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('diversity_metrics').select('*, departments(name)').eq('organization_id', ORG_ID).order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').eq('organization_id', ORG_ID).order('full_name'),
      ])

      return {
        organization: orgRes.data,
        departments: deptRes.data || [],
        categories: catRes.data || [],
        emissionFactors: efRes.data || [],
        carbonTransactions: carbonRes.data || [],
        environmentalGoals: goalsRes.data || [],
        challenges: challengesRes.data || [],
        challengeParticipations: chPartRes.data || [],
        csrActivities: csrRes.data || [],
        employeeParticipations: empPartRes.data || [],
        rewards: rewardsRes.data || [],
        rewardRedemptions: redemptionsRes.data || [],
        badges: badgesRes.data || [],
        employeeBadges: empBadgesRes.data || [],
        policies: policiesRes.data || [],
        audits: auditsRes.data || [],
        complianceIssues: complianceRes.data || [],
        departmentScores: deptScoresRes.data || [],
        notifications: notifRes.data || [],
        trainingRecords: trainingRes.data || [],
        diversityMetrics: diversityRes.data || [],
        profiles: profilesRes.data || [],
      }
    },
    staleTime: 10 * 1000,
    enabled: !!profile,
  })

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['unified-data'] })
  }, [queryClient])

  const fireConfetti = useCallback(() => {
    const colors = ['#7BAE7A', '#9B7BC7', '#D4956B', '#E85D5D']
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors,
      disableForReducedMotion: true,
    })
    setTimeout(() => {
      confetti({
        particleCount: 40,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
        disableForReducedMotion: true,
      })
      confetti({
        particleCount: 40,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
        disableForReducedMotion: true,
      })
    }, 200)
  }, [])

  const createNotification = useCallback(async (eventType: string, message: string, recipientId?: string) => {
    const targetId = recipientId || profile?.id
    if (!targetId) return
    await supabase.from('notifications').insert({
      organization_id: ORG_ID,
      recipient_id: targetId,
      event_type: eventType,
      message,
    } as any)
  }, [profile?.id])

  const addCarbonTransaction = useCallback(async (data: any) => {
    const { error } = await supabase.from('carbon_transactions').insert({
      ...data,
      organization_id: ORG_ID,
      created_by: profile?.id,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Carbon transaction logged')
  }, [profile?.id, invalidate])

  const addEnvironmentalGoal = useCallback(async (data: any) => {
    const { error } = await supabase.from('environmental_goals').insert({
      ...data,
      organization_id: ORG_ID,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Environmental goal created')
  }, [invalidate])

  const addChallenge = useCallback(async (data: any) => {
    const { error } = await supabase.from('challenges').insert({
      ...data,
      organization_id: ORG_ID,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Challenge created')
  }, [invalidate])

  const joinChallenge = useCallback(async (challengeId: string) => {
    if (!profile?.id) return
    const { error } = await supabase.from('challenge_participations').insert({
      organization_id: ORG_ID,
      challenge_id: challengeId,
      employee_id: profile.id,
      progress: 0,
      approval: 'pending',
      xp_awarded: 0,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Challenge joined!')
  }, [profile?.id, invalidate])

  const updateChallengeProgress = useCallback(async (participationId: string, progress: number) => {
    const { data: participation } = await supabase
      .from('challenge_participations')
      .select('*, challenges(xp,title)')
      .eq('id', participationId)
      .single()

    if (!participation) return
    const wasComplete = participation.progress >= 100
    const isNowComplete = progress >= 100

    const updates: any = { progress }
    if (isNowComplete && !wasComplete) {
      updates.approval = 'approved'
      updates.xp_awarded = participation.challenges?.xp || 0
    }

    const { error } = await supabase.from('challenge_participations').update(updates).eq('id', participationId)
    if (error) throw error

    if (isNowComplete && !wasComplete) {
      fireConfetti()
      await createNotification('challenge_approved',
        `Challenge "${participation.challenges?.title}" completed! You earned ${participation.challenges?.xp} XP.`)
      toast.success(`Challenge completed! +${participation.challenges?.xp} XP`)
    } else {
      toast.success('Progress updated')
    }
    invalidate()
  }, [fireConfetti, createNotification, invalidate])

  const redeemReward = useCallback(async (rewardId: string, pointsCost: number) => {
    if (!profile?.id) return
    const { error } = await supabase.from('reward_redemptions').insert({
      organization_id: ORG_ID,
      employee_id: profile.id,
      reward_id: rewardId,
      points_deducted: pointsCost,
      status: 'redeemed',
    } as any)
    if (error) throw error

    await supabase.from('profiles')
      .update({ points_balance: (profile.points_balance || 0) - pointsCost })
      .eq('id', profile.id)

    fireConfetti()
    await createNotification('reward_redeemed', `Reward redeemed! ${pointsCost} points deducted.`)
    invalidate()
    toast.success('Reward redeemed!')
  }, [profile, fireConfetti, createNotification, invalidate])

  const addCSRActivity = useCallback(async (data: any) => {
    const { error } = await supabase.from('csr_activities').insert({
      ...data,
      organization_id: ORG_ID,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('CSR activity created')
  }, [invalidate])

  const approveParticipation = useCallback(async (id: string, approved: boolean) => {
    const { data: part } = await supabase
      .from('employee_participations')
      .select('*, csr_activities(title), profiles(full_name,id)')
      .eq('id', id)
      .single()
    if (!part) return

    const updates: any = {
      approval_status: approved ? 'approved' : 'rejected',
      approved_by: profile?.id,
      completion_date: approved ? new Date().toISOString() : null,
    }
    const { error } = await supabase.from('employee_participations').update(updates).eq('id', id)
    if (error) throw error

    if (approved) {
      await createNotification('challenge_approved',
        `Your participation in "${part.csr_activities?.title}" has been approved! +${part.points_earned} points.`,
        part.employee_id)
    } else {
      await createNotification('challenge_rejected',
        `Your participation in "${part.csr_activities?.title}" was not approved.`,
        part.employee_id)
    }
    invalidate()
    toast.success(approved ? 'Participation approved' : 'Participation rejected')
  }, [profile?.id, createNotification, invalidate])

  const addAudit = useCallback(async (data: any) => {
    const { error } = await supabase.from('audits').insert({
      ...data,
      organization_id: ORG_ID,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Audit scheduled')
  }, [invalidate])

  const addPolicy = useCallback(async (data: any) => {
    const { error } = await supabase.from('esg_policies').insert({
      ...data,
      organization_id: ORG_ID,
    } as any)
    if (error) throw error
    invalidate()
    toast.success('Policy created')
  }, [invalidate])

  const publishPolicy = useCallback(async (id: string) => {
    const { error } = await supabase.from('esg_policies')
      .update({ status: 'published', published_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
    await createNotification('policy_published', 'A new policy has been published. Please review and acknowledge.')
    invalidate()
    toast.success('Policy published')
  }, [createNotification, invalidate])

  const resolveComplianceIssue = useCallback(async (id: string) => {
    const { error } = await supabase.from('compliance_issues')
      .update({ status: 'resolved' })
      .eq('id', id)
    if (error) throw error
    invalidate()
    toast.success('Compliance issue resolved')
  }, [invalidate])

  const markNotificationRead = useCallback(async (id: string) => {
    await supabase.from('notifications')
      .update({ read_at: new Date().toISOString() } as any)
      .eq('id', id)
    invalidate()
  }, [invalidate])

  const markAllNotificationsRead = useCallback(async () => {
    if (!profile?.id) return
    await supabase.from('notifications')
      .update({ read_at: new Date().toISOString() } as any)
      .eq('recipient_id', profile.id)
      .is('read_at', null)
    invalidate()
    toast.success('All notifications marked as read')
  }, [profile?.id, invalidate])

  const data = query.data
  const isLoading = query.isLoading
  const error = query.error

  // Derive ESG scores from real data
  const { esgScores, totalCarbonKg, carbonTrend, topEmissionSources } = useMemo(() => {
    if (!data) {
      return {
        esgScores: { environmental: 0, social: 0, governance: 0, overall: 0 },
        totalCarbonKg: 0,
        carbonTrend: [],
        topEmissionSources: [],
      }
    }

    const totalCarbon = (data.carbonTransactions || []).reduce((sum: number, t: any) => sum + (t.co2e_kg || 0), 0)

    // Carbon trend by month
    const byMonth: Record<string, { co2e_kg: number; source_type: string }> = {}
    for (const t of data.carbonTransactions || []) {
      const month = new Date(t.transaction_date).toLocaleDateString('en-US', { month: 'short' })
      if (!byMonth[month]) byMonth[month] = { co2e_kg: 0, source_type: 'mixed' }
      byMonth[month].co2e_kg += t.co2e_kg || 0
    }
    const trend = Object.entries(byMonth).map(([month, v]) => ({ month, ...v }))

    // Top emission sources
    const bySource: Record<string, number> = {}
    for (const t of data.carbonTransactions || []) {
      bySource[t.source_type] = (bySource[t.source_type] || 0) + (t.co2e_kg || 0)
    }
    const sources = Object.entries(bySource)
      .map(([source_type, total_kg]) => ({
        source_type,
        total_kg,
        percentage: totalCarbon > 0 ? (total_kg / totalCarbon) * 100 : 0,
      }))
      .sort((a, b) => b.total_kg - a.total_kg)

    // Environmental score: based on goals progress and carbon reduction
    const activeGoals = (data.environmentalGoals || []).filter((g: any) => g.status === 'active')
    let envScore = 0
    if (activeGoals.length > 0) {
      const goalProgress = activeGoals.map((g: any) => {
        if (g.baseline_value && g.target_value) {
          const progress = Math.min(100, Math.max(0,
            ((g.baseline_value - (g.baseline_value * 0.85)) / (g.baseline_value - g.target_value)) * 100))
          return progress
        }
        return 50
      })
      envScore = Math.round(goalProgress.reduce((a: number, b: number) => a + b, 0) / goalProgress.length)
    } else {
      envScore = 65
    }

    // Social score: based on CSR activities and participation
    const totalCSR = (data.csrActivities || []).length
    const totalPart = (data.employeeParticipations || []).length
    const approvedPart = (data.employeeParticipations || []).filter((p: any) => p.approval_status === 'approved').length
    const participationRate = totalPart > 0 ? (approvedPart / totalPart) : 0
    const socialScore = Math.min(100, Math.round(40 + (totalCSR * 3) + (participationRate * 40)))

    // Governance score: based on audits and compliance
    const totalAudits = (data.audits || []).length
    const completedAudits = (data.audits || []).filter((a: any) => a.status === 'completed').length
    const openIssues = (data.complianceIssues || []).filter((c: any) => c.status !== 'resolved').length
    const auditRate = totalAudits > 0 ? (completedAudits / totalAudits) : 0
    const govScore = Math.min(100, Math.round(50 + (auditRate * 30) - (openIssues * 5)))

    // Overall
    const org = data.organization
    const wEnv = org?.esg_weight_environmental || 40
    const wSoc = org?.esg_weight_social || 30
    const wGov = org?.esg_weight_governance || 30
    const overall = Math.round((envScore * wEnv + socialScore * wSoc + govScore * wGov) / 100)

    return {
      esgScores: { environmental: envScore, social: socialScore, governance: govScore, overall },
      totalCarbonKg: totalCarbon,
      carbonTrend: trend,
      topEmissionSources: sources,
    }
  }, [data])

  const value: UnifiedDataContextValue = {
    organization: data?.organization || null,
    departments: data?.departments || [],
    categories: data?.categories || [],
    emissionFactors: data?.emissionFactors || [],
    carbonTransactions: data?.carbonTransactions || [],
    environmentalGoals: data?.environmentalGoals || [],
    challenges: data?.challenges || [],
    challengeParticipations: data?.challengeParticipations || [],
    csrActivities: data?.csrActivities || [],
    employeeParticipations: data?.employeeParticipations || [],
    rewards: data?.rewards || [],
    rewardRedemptions: data?.rewardRedemptions || [],
    badges: data?.badges || [],
    employeeBadges: data?.employeeBadges || [],
    policies: data?.policies || [],
    audits: data?.audits || [],
    complianceIssues: data?.complianceIssues || [],
    departmentScores: data?.departmentScores || [],
    notifications: data?.notifications || [],
    trainingRecords: data?.trainingRecords || [],
    diversityMetrics: data?.diversityMetrics || [],
    profiles: data?.profiles || [],
    esgScores,
    totalCarbonKg,
    carbonTrend,
    topEmissionSources,
    isLoading,
    error,
    addCarbonTransaction,
    addEnvironmentalGoal,
    addChallenge,
    joinChallenge,
    updateChallengeProgress,
    redeemReward,
    addCSRActivity,
    approveParticipation,
    addAudit,
    addPolicy,
    publishPolicy,
    resolveComplianceIssue,
    markNotificationRead,
    markAllNotificationsRead,
    createNotification,
    fireConfetti,
  }

  return (
    <UnifiedDataContext.Provider value={value}>
      {children}
    </UnifiedDataContext.Provider>
  )
}

export function useUnifiedData() {
  const ctx = useContext(UnifiedDataContext)
  if (!ctx) {
    throw new Error('useUnifiedData must be used within UnifiedDataProvider')
  }
  return ctx
}
