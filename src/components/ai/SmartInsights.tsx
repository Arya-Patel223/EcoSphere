import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Factory, Leaf, Users, ShieldAlert, TrendingUp,
  TrendingDown, GraduationCap, Trophy, ClipboardCheck,
  Building2, Sparkles, AlertTriangle, CheckCircle2, Info,
  RefreshCw
} from 'lucide-react'
import { fetchESGContext, generateSmartInsights, calculateConfidence } from '@/lib/ai/AIService'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Factory, Leaf, Users, ShieldAlert, TrendingUp,
  TrendingDown, GraduationCap, Trophy, ClipboardCheck, Building2,
}

const TYPE_CONFIG = {
  warning: {
    icon: AlertTriangle,
    bg: 'bg-warning/5 border-warning/20',
    iconColor: 'text-warning-foreground',
    iconBg: 'bg-warning/10',
  },
  success: {
    icon: CheckCircle2,
    bg: 'bg-success/5 border-success/20',
    iconColor: 'text-success',
    iconBg: 'bg-success/10',
  },
  info: {
    icon: Info,
    bg: 'bg-primary/5 border-primary/20',
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
  },
}

export function SmartInsights() {
  const { data: context, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['ai-esg-context'],
    queryFn: fetchESGContext,
    staleTime: 60 * 1000,
  })
  const { askAI, refreshContext } = useAICopilot()

  if (isLoading || !context) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Today's Sustainability Brief</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted/30 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  const insights = generateSmartInsights(context)
  const confidence = calculateConfidence(context)

  if (insights.length === 0) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Today's Sustainability Brief</h3>
            <p className="text-[11px] text-muted-foreground">AI-generated from live data · {confidence.score}% data coverage</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-[11px] text-muted-foreground hover:text-foreground"
            onClick={() => { refetch(); refreshContext() }}
            disabled={isFetching}
          >
            <RefreshCw className={cn('h-3 w-3 mr-1', isFetching && 'animate-spin')} />
            Refresh
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-[11px] text-primary hover:text-primary"
            onClick={() => askAI('Provide a detailed analysis of today\'s sustainability insights. What are the key highlights, risks, and recommendations?')}
          >
            <Sparkles className="h-3 w-3 mr-1" />
            Ask AI
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((insight, i) => {
          const config = TYPE_CONFIG[insight.type]
          const Icon = ICON_MAP[insight.icon] || config.icon
          return (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => askAI(`Tell me more about this insight: "${insight.message}". Provide detailed analysis and recommendations.`)}
              className={cn(
                'flex items-center gap-3 rounded-lg border p-3 text-left hover:shadow-sm transition-all',
                config.bg
              )}
            >
              <div className={cn('flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg', config.iconBg)}>
                <Icon className={cn('h-4 w-4', config.iconColor)} />
              </div>
              <p className="text-xs font-medium text-foreground leading-snug">{insight.message}</p>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
