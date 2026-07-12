import { supabase } from '@/lib/supabase'
import { buildESGContext, type ESGContext } from '@/lib/ai/AIContextBuilder'
import { SYSTEM_PROMPT, buildContextPrompt, buildExecutiveReportPrompt } from '@/lib/ai/PromptTemplates'

export type { ESGContext } from '@/lib/ai/AIContextBuilder'
export { buildESGContext } from '@/lib/ai/AIContextBuilder'

export interface ChatMessage {
  id?: string
  role: 'user' | 'assistant'
  content: string
  isLoading?: boolean
  error?: boolean
  confidence?: number
  confidenceLabel?: string
  page?: string
  timestamp?: number
}

export interface AIChartData {
  type: 'bar' | 'line' | 'area' | 'pie' | 'radar' | 'radial'
  title: string
  data: Array<Record<string, any>>
  config: Record<string, { label: string; color: string }>
  keys?: Array<{ key: string; label: string; color: string }>
  dataKey?: string
  xKey?: string
}

export async function fetchESGContext(): Promise<ESGContext> {
  return buildESGContext()
}

export async function sendChatMessage(
  promptOrMessages: string | ChatMessage[],
  historyOrContext: any,
  ctx?: ESGContext | null
): Promise<string> {
  const context = ctx ?? (historyOrContext as ESGContext) ?? null
  const contextPrompt = context ? buildContextPrompt(context) : ''
  const { data: { session } } = await supabase.auth.getSession()
  const accessToken = session?.access_token || ''

  let messages: Array<{ role: string; content: string }>
  if (typeof promptOrMessages === 'string') {
    const history = Array.isArray(historyOrContext) ? historyOrContext : []
    messages = [
      ...history.map((m: ChatMessage) => ({ role: m.role, content: m.content })),
      { role: 'user', content: promptOrMessages },
    ]
  } else {
    messages = promptOrMessages.map(m => ({ role: m.role, content: m.content }))
  }

  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-copilot`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({
      messages,
      context: contextPrompt,
      systemPrompt: SYSTEM_PROMPT,
    }),
  })

  if (!response.ok) {
    const errText = await response.text().catch(() => 'AI service unavailable')
    throw new Error(errText)
  }

  const data = await response.json()
  return data.reply || data.content || data.message || 'No response received.'
}

export async function generateExecutiveReport(context: ESGContext): Promise<string> {
  const prompt = buildExecutiveReportPrompt(context)
  return sendChatMessage(prompt, [], context)
}

export function generateSmartInsights(ctx: ESGContext): Array<{ type: 'warning' | 'success' | 'info'; icon: string; message: string }> {
  const insights: Array<{ type: 'warning' | 'success' | 'info'; icon: string; message: string }> = []

  if (ctx.overallESG >= 75) {
    insights.push({ type: 'success', icon: 'TrendingUp', message: `Strong ESG performance at ${ctx.overallESG}/100 — ${ctx.organization?.name || 'Your organization'} is in the top quartile.` })
  } else if (ctx.overallESG < 50) {
    insights.push({ type: 'warning', icon: 'AlertTriangle', message: `ESG score is ${ctx.overallESG}/100 — below industry average. Immediate action recommended.` })
  }

  if (ctx.overdueComplianceIssues > 0) {
    insights.push({ type: 'warning', icon: 'ShieldAlert', message: `${ctx.overdueComplianceIssues} overdue compliance issue${ctx.overdueComplianceIssues > 1 ? 's' : ''} — review and resolve immediately.` })
  }

  if (ctx.audits.overdue > 0) {
    insights.push({ type: 'warning', icon: 'ClipboardCheck', message: `${ctx.audits.overdue} audit${ctx.audits.overdue > 1 ? 's' : ''} overdue — schedule and complete to maintain compliance.` })
  }

  if (ctx.carbonTrend.length >= 2) {
    const recent = ctx.carbonTrend[ctx.carbonTrend.length - 1]
    const prev = ctx.carbonTrend[ctx.carbonTrend.length - 2]
    if (recent && prev && recent.co2e_kg < prev.co2e_kg) {
      const reduction = ((prev.co2e_kg - recent.co2e_kg) / prev.co2e_kg * 100).toFixed(1)
      insights.push({ type: 'success', icon: 'Factory', message: `Carbon emissions decreased ${reduction}% from ${prev.month} to ${recent.month}.` })
    }
  }

  if (ctx.goals.length > 0) {
    const atRisk = ctx.goals.filter(g => g.progress_percent < 30 && g.status === 'active')
    if (atRisk.length > 0) {
      insights.push({ type: 'warning', icon: 'Target', message: `${atRisk.length} environmental goal${atRisk.length > 1 ? 's' : ''} below 30% progress — at risk of not being achieved.` })
    }
  }

  if (ctx.challengeActivity.active_challenges > 0) {
    insights.push({ type: 'info', icon: 'Trophy', message: `${ctx.challengeActivity.active_challenges} active challenge${ctx.challengeActivity.active_challenges > 1 ? 's' : ''} — ${ctx.challengeActivity.in_progress} in progress, ${ctx.challengeActivity.completed} completed.` })
  }

  if (ctx.trainingCompletion.completion_rate < 50 && ctx.trainingCompletion.total_records > 0) {
    insights.push({ type: 'warning', icon: 'BookOpen', message: `Training completion rate at ${ctx.trainingCompletion.completion_rate}% — below target.` })
  }

  if (ctx.policies.draft > 0) {
    insights.push({ type: 'info', icon: 'FileText', message: `${ctx.policies.draft} draft polic${ctx.policies.draft > 1 ? 'ies' : 'y'} pending publication.` })
  }

  if (insights.length === 0) {
    insights.push({ type: 'info', icon: 'Sparkles', message: 'All systems nominal. No critical alerts at this time.' })
  }

  return insights.slice(0, 6)
}

export function calculateConfidence(ctx: ESGContext): { score: number; label: string; details: string } {
  const checks = [
    { has: ctx.departmentScores.length > 0, weight: 1 },
    { has: ctx.carbonTrend.length > 0, weight: 1 },
    { has: ctx.goals.length > 0, weight: 1 },
    { has: ctx.openComplianceIssues.length >= 0, weight: 1 },
    { has: ctx.challengeActivity.total_challenges > 0, weight: 0.5 },
    { has: ctx.trainingCompletion.total_records > 0, weight: 0.5 },
    { has: ctx.policies.total > 0, weight: 0.5 },
    { has: ctx.audits.total > 0, weight: 0.5 },
  ]

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0)
  const passedWeight = checks.filter(c => c.has).reduce((sum, c) => sum + c.weight, 0)
  const score = Math.round((passedWeight / totalWeight) * 100)

  let label = 'Low'
  if (score >= 80) label = 'High'
  else if (score >= 50) label = 'Medium'

  return { score, label, details: `${checks.filter(c => c.has).length}/${checks.length} data sources available` }
}

export function generateChartData(query: string, ctx: ESGContext | null): AIChartData | null {
  if (!ctx || !ctx.carbonTrend || !ctx.departmentScores || !ctx.topEmissionSources || !ctx.goals || !ctx.openComplianceIssues) {
    return null
  }
  const q = query.toLowerCase()

  if (q.includes('carbon') || q.includes('emission')) {
    if (ctx.carbonTrend.length > 0) {
      return {
        type: 'area',
        title: 'Carbon Emissions Trend',
        data: ctx.carbonTrend.map(m => ({ month: m.month, co2e: (m.co2e_kg / 1000).toFixed(2) })),
        config: { co2e: { label: 'CO₂e (tonnes)', color: 'var(--eco)' } },
        dataKey: 'co2e',
        xKey: 'month',
      }
    }
  }

  if (q.includes('department') && (q.includes('score') || q.includes('compare') || q.includes('rank'))) {
    if (ctx.departmentScores.length > 0) {
      return {
        type: 'bar',
        title: 'Department ESG Scores',
        data: ctx.departmentScores.slice(0, 6).map(d => ({
          name: d.department_name.split(' ')[0],
          Environmental: d.environmental_score,
          Social: d.social_score,
          Governance: d.governance_score,
        })),
        config: {
          Environmental: { label: 'Environmental', color: 'var(--eco)' },
          Social: { label: 'Social', color: 'var(--social)' },
          Governance: { label: 'Governance', color: 'var(--gov)' },
        },
        xKey: 'name',
      }
    }
  }

  if (q.includes('emission') && q.includes('source') || q.includes('breakdown')) {
    if (ctx.topEmissionSources.length > 0) {
      return {
        type: 'pie',
        title: 'Emission Sources Breakdown',
        data: ctx.topEmissionSources.map(s => ({ name: s.source_type, value: s.percentage })),
        config: { value: { label: 'Percentage', color: 'var(--eco)' } },
        dataKey: 'value',
        xKey: 'name',
      }
    }
  }

  return null
}
