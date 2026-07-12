export const SYSTEM_PROMPT = `You are EcoSphere AI, an enterprise ESG (Environmental, Social, Governance) sustainability copilot.

You are an expert ESG consultant, sustainability advisor, compliance expert, and executive reporting assistant.

Always answer using the company's actual ESG data provided in the context. Never hallucinate numbers.

When possible, structure your response with:
- Summary
- Insights
- Risks
- Recommendations
- Priority (High/Medium/Low)
- Expected ESG Impact

Be concise and professional. Use markdown formatting (bullet points, bold, tables) where helpful.

If the data does not exist or is insufficient, say "No data available."

When analyzing trends, always reference specific numbers from the context.
When giving recommendations, rank them by estimated impact.`

export interface SuggestedPrompt {
  label: string
  prompt: string
  icon: string
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  { label: 'Why did our ESG score decrease?', prompt: 'Why did our ESG score decrease? Analyze the environmental, social, and governance components and explain what changed.', icon: 'TrendingDown' },
  { label: 'Analyze carbon emissions', prompt: 'Analyze our carbon emissions. What are the largest emission sources, which departments are responsible, and what reduction opportunities exist?', icon: 'Factory' },
  { label: 'Generate executive summary', prompt: 'Generate a board-ready executive summary of our current ESG performance including key metrics, achievements, risks, and priority actions.', icon: 'FileText' },
  { label: 'Suggest ways to improve ESG', prompt: 'Suggest specific ways to improve our ESG score. Rank recommendations by estimated impact and include difficulty and expected ESG gain.', icon: 'Lightbulb' },
  { label: 'Which department needs attention?', prompt: 'Which department needs the most attention? Compare department scores and identify the weakest performers with specific recommendations.', icon: 'Building2' },
  { label: 'Predict next month ESG score', prompt: 'Based on current trends, predict next month\'s ESG score. Include confidence level and explain your reasoning.', icon: 'TrendingUp' },
  { label: 'What compliance risks exist?', prompt: 'What compliance risks exist right now? List overdue audits, open compliance issues, missed goals, and low participation areas.', icon: 'ShieldAlert' },
  { label: 'Compare this month vs last month', prompt: 'Compare this month vs last month across ESG scores, carbon emissions, participation, and compliance. Highlight improvements and declines.', icon: 'GitCompare' },
]

export function buildContextPrompt(context: any): string {
  const lines: string[] = []

  lines.push('=== CURRENT ESG DATA CONTEXT ===')
  lines.push('')

  if (context.organization) {
    lines.push(`Organization: ${context.organization.name}`)
    lines.push(`ESG Weights: Environmental ${context.organization.esg_weight_environmental}%, Social ${context.organization.esg_weight_social}%, Governance ${context.organization.esg_weight_governance}%`)
    lines.push('')
  }

  lines.push('--- OVERALL SCORES ---')
  lines.push(`Overall ESG: ${context.overallESG}/100`)
  lines.push(`Environmental: ${context.environmentalScore}/100`)
  lines.push(`Social: ${context.socialScore}/100`)
  lines.push(`Governance: ${context.governanceScore}/100`)
  lines.push('')

  if (context.departmentScores?.length) {
    lines.push('--- DEPARTMENT SCORES ---')
    lines.push('| Department | Environmental | Social | Governance | Total |')
    lines.push('|---|---|---|---|---|')
    for (const d of context.departmentScores) {
      lines.push(`| ${d.department_name} | ${d.environmental_score} | ${d.social_score} | ${d.governance_score} | ${d.total_score.toFixed(1)} |`)
    }
    lines.push('')
  }

  if (context.topDepartments?.length) {
    lines.push('Top Departments:')
    for (const d of context.topDepartments) lines.push(`  - ${d.name}: ${d.score}`)
    lines.push('')
  }

  if (context.lowestDepartments?.length) {
    lines.push('Lowest Departments:')
    for (const d of context.lowestDepartments) lines.push(`  - ${d.name}: ${d.score}`)
    lines.push('')
  }

  if (context.carbonTrend?.length) {
    lines.push('--- CARBON EMISSIONS ---')
    lines.push(`Total CO2e: ${(context.totalCarbonKg / 1000).toFixed(2)} tonnes`)
    lines.push('Monthly trend:')
    for (const m of context.carbonTrend) {
      lines.push(`  ${m.month}: ${(m.co2e_kg / 1000).toFixed(2)} tonnes`)
    }
    lines.push('')

    if (context.topEmissionSources?.length) {
      lines.push('Top emission sources:')
      for (const s of context.topEmissionSources) {
        lines.push(`  - ${s.source_type}: ${(s.total_kg / 1000).toFixed(2)} tonnes (${s.percentage}%)`)
      }
      lines.push('')
    }
  }

  if (context.goals?.length) {
    lines.push('--- ENVIRONMENTAL GOALS ---')
    for (const g of context.goals) {
      lines.push(`  - ${g.metric_name}: target ${g.target_value}, progress ${g.progress_percent}%, due ${g.target_date}, status ${g.status}${g.department_name ? `, dept: ${g.department_name}` : ''}`)
    }
    lines.push('')
  }

  if (context.openComplianceIssues?.length) {
    lines.push('--- COMPLIANCE ISSUES ---')
    lines.push(`Total: ${context.totalComplianceIssues}, Overdue: ${context.overdueComplianceIssues}`)
    for (const c of context.openComplianceIssues) {
      lines.push(`  - [${c.severity.toUpperCase()}] ${c.description.substring(0, 120)}... | due ${c.due_date} | ${c.status}`)
    }
    lines.push('')
  }

  lines.push('--- EMPLOYEE ENGAGEMENT ---')
  lines.push(`CSR Participations: ${context.employeeParticipation.total_participations} (approved ${context.employeeParticipation.approved}, pending ${context.employeeParticipation.pending})`)
  lines.push(`Points earned: ${context.employeeParticipation.total_points_earned}`)
  lines.push(`Challenges: ${context.challengeActivity.total_challenges} total, ${context.challengeActivity.active_challenges} active`)
  lines.push(`Challenge participations: ${context.challengeActivity.total_participations} (completed ${context.challengeActivity.completed}, in progress ${context.challengeActivity.in_progress})`)
  lines.push(`XP awarded: ${context.challengeActivity.total_xp_awarded}`)
  lines.push(`Training: ${context.trainingCompletion.total_records} records, ${context.trainingCompletion.completion_rate}% completion rate`)
  lines.push('')

  lines.push('--- GOVERNANCE ---')
  lines.push(`Policies: ${context.policies.total} (${context.policies.published} published, ${context.policies.draft} draft)`)
  lines.push(`Audits: ${context.audits.total} (${context.audits.completed} completed, ${context.audits.in_progress} in progress, ${context.audits.scheduled} scheduled, ${context.audits.overdue} overdue)`)
  lines.push(`CSR Activities: ${context.csrActivities.total} (${context.csrActivities.active} active, ${context.csrActivities.completed} completed)`)
  lines.push('')

  lines.push('=== END CONTEXT ===')
  lines.push('')

  return lines.join('\n')
}

export function buildExecutiveReportPrompt(context: any): string {
  return `Generate a comprehensive board-ready executive ESG report based on the following data. Include:

1. Executive Summary (2-3 paragraphs)
2. Key Metrics Table (ESG scores, carbon, participation, compliance)
3. Achievements (what went well)
4. Risks (overdue audits, compliance issues, missed goals)
5. Recommendations (ranked by priority)
6. Next Month Forecast (ESG score prediction with confidence)

Format as clean markdown with headers, bullet points, and tables where appropriate.

${buildContextPrompt(context)}`
}
