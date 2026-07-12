import { TrendingDown, Factory, FileText, Lightbulb, Building2, TrendingUp, ShieldAlert, GitCompare, Target, Users, Trophy, BarChart3, ArrowRight, ClipboardCheck, Plus, Download, Share2, Eye } from 'lucide-react'

export interface AIAction {
  label: string
  icon: string
  href?: string
  prompt?: string
  action?: 'navigate' | 'ask' | 'export' | 'generate'
}

// Dynamic action extraction from AI response content
export function extractActions(content: string, context?: { page?: string }): AIAction[] {
  const actions: AIAction[] = []
  const lower = content.toLowerCase()

  // Carbon / emissions related
  if (lower.includes('carbon') || lower.includes('emission') || lower.includes('co2')) {
    actions.push({ label: 'View Carbon Dashboard', icon: 'Factory', href: '/environmental', action: 'navigate' })
    actions.push({ label: 'Analyze Department', icon: 'Building2', prompt: 'Which department has the highest carbon emissions and why?', action: 'ask' })
    if (lower.includes('goal') || lower.includes('target') || lower.includes('reduc')) {
      actions.push({ label: 'Create Reduction Goal', icon: 'Target', href: '/environmental', action: 'navigate' })
    }
  }

  // Compliance related
  if (lower.includes('compliance') || lower.includes('audit') || lower.includes('governance')) {
    actions.push({ label: 'Open Compliance Issues', icon: 'ShieldAlert', href: '/governance', action: 'navigate' })
    if (lower.includes('overdue') || lower.includes('risk')) {
      actions.push({ label: 'Schedule Audit', icon: 'ClipboardCheck', href: '/governance', action: 'navigate' })
    }
    actions.push({ label: 'Assign Owner', icon: 'Users', prompt: 'Which compliance issues need owners assigned?', action: 'ask' })
  }

  // Report related
  if (lower.includes('report') || lower.includes('summary') || lower.includes('executive') || lower.includes('board')) {
    actions.push({ label: 'Open Analytics', icon: 'BarChart3', href: '/reports', action: 'navigate' })
    actions.push({ label: 'Generate Report', icon: 'FileText', prompt: 'Generate a comprehensive executive ESG report.', action: 'generate' })
  }

  // Goal related
  if (lower.includes('goal') || lower.includes('target') || lower.includes('progress')) {
    if (!actions.some(a => a.label.includes('Reduction'))) {
      actions.push({ label: 'Create Goal', icon: 'Target', href: '/environmental', action: 'navigate' })
    }
    actions.push({ label: 'View Progress', icon: 'TrendingUp', href: '/environmental', action: 'navigate' })
  }

  // Department related
  if (lower.includes('department') || lower.includes('rank') || lower.includes('compare')) {
    actions.push({ label: 'View Departments', icon: 'Building2', href: '/reports', action: 'navigate' })
    actions.push({ label: 'Compare Departments', icon: 'GitCompare', prompt: 'Compare all departments and rank them by ESG performance.', action: 'ask' })
  }

  // Challenge / gamification
  if (lower.includes('challenge') || lower.includes('badge') || lower.includes('reward') || lower.includes('gamif')) {
    actions.push({ label: 'View Challenges', icon: 'Trophy', href: '/gamification', action: 'navigate' })
  }

  // Training / social
  if (lower.includes('training') || lower.includes('csr') || lower.includes('participat')) {
    actions.push({ label: 'Open Social Page', icon: 'Users', href: '/social', action: 'navigate' })
  }

  // Recommendation related
  if (lower.includes('recommend') || lower.includes('suggest') || lower.includes('improve')) {
    actions.push({ label: 'Create Goal', icon: 'Target', href: '/environmental', action: 'navigate' })
    actions.push({ label: 'Estimate Impact', icon: 'Lightbulb', prompt: 'What is the estimated ESG impact of implementing your recommendations?', action: 'ask' })
  }

  // Prediction / forecast
  if (lower.includes('predict') || lower.includes('forecast') || lower.includes('next month')) {
    actions.push({ label: 'View Trends', icon: 'TrendingUp', href: '/reports', action: 'navigate' })
  }

  // Remove duplicates (by label)
  const seen = new Set<string>()
  const unique = actions.filter(a => {
    if (seen.has(a.label)) return false
    seen.add(a.label)
    return true
  })

  return unique.slice(0, 4)
}

// Follow-up suggestions based on the current query
export function getFollowUpSuggestions(userMessage: string): string[] {
  const q = userMessage.toLowerCase()
  const suggestions: string[] = []

  if (q.includes('carbon') || q.includes('emission')) {
    suggestions.push('Analyze Manufacturing')
    suggestions.push('Compare Last Quarter')
    suggestions.push('Recommend Improvements')
    suggestions.push('Predict Next Month')
  } else if (q.includes('compliance') || q.includes('risk')) {
    suggestions.push('Schedule Audit')
    suggestions.push('Assign Owners')
    suggestions.push('Generate Report')
    suggestions.push('View Goals')
  } else if (q.includes('department') || q.includes('compare')) {
    suggestions.push('Analyze Top Department')
    suggestions.push('Analyze Lowest Department')
    suggestions.push('Recommend Improvements')
    suggestions.push('Generate Report')
  } else if (q.includes('predict') || q.includes('forecast')) {
    suggestions.push('Analyze Carbon Trend')
    suggestions.push('View Compliance Risks')
    suggestions.push('Generate Report')
    suggestions.push('Recommend Improvements')
  } else if (q.includes('report') || q.includes('summary')) {
    suggestions.push('Predict Next Month')
    suggestions.push('Analyze Carbon')
    suggestions.push('View Compliance')
    suggestions.push('Compare Departments')
  } else if (q.includes('recommend') || q.includes('improve') || q.includes('suggest')) {
    suggestions.push('Create Goal')
    suggestions.push('Predict Next Month')
    suggestions.push('Analyze Carbon')
    suggestions.push('Generate Report')
  } else {
    suggestions.push('Analyze Carbon Emissions')
    suggestions.push('View Compliance Risks')
    suggestions.push('Predict Next Month')
    suggestions.push('Generate Report')
  }

  return suggestions.slice(0, 5)
}

export const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingDown, Factory, FileText, Lightbulb, Building2, TrendingUp,
  ShieldAlert, GitCompare, Target, Users, Trophy, BarChart3,
  ArrowRight, ClipboardCheck, Plus, Download, Share2, Eye,
}
