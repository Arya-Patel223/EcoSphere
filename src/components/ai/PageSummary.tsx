import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ChevronDown, Loader2, TrendingUp, AlertTriangle, CheckCircle2, Lightbulb } from 'lucide-react'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { sendChatMessage, fetchESGContext, type ESGContext } from '@/lib/ai/AIService'
import { renderMarkdown } from './MarkdownRenderer'
import { cn } from '@/lib/utils'

const PAGE_PROMPTS: Record<string, string> = {
  '/dashboard': 'Provide a brief summary of the overall ESG performance. Include key metrics, top risks, and recommendations.',
  '/environmental': 'Summarize the environmental performance. Include carbon emissions trends, top emitters, goal progress, and risks.',
  '/social': 'Summarize the social performance. Include CSR participation, training completion, diversity, and recommendations.',
  '/governance': 'Summarize the governance performance. Include policy status, audit completion, compliance issues, and risks.',
  '/gamification': 'Summarize the gamification performance. Include challenge participation, badges, rewards, and leaderboard.',
  '/reports': 'Summarize the key ESG metrics for reporting. Include scores, carbon, compliance, and trends.',
}

export function PageSummary({ page }: { page: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState('')
  const { esgContext } = useAICopilot()

  const prompt = PAGE_PROMPTS[page] || PAGE_PROMPTS['/dashboard']

  const handleGenerate = async () => {
    if (summary) {
      setOpen(!open)
      return
    }
    setOpen(true)
    setLoading(true)
    try {
      let ctx = esgContext as ESGContext | null
      if (!ctx) ctx = await fetchESGContext()
      const response = await sendChatMessage(prompt, [], ctx)
      setSummary(response)
    } catch (err) {
      setSummary('Failed to generate summary. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card shadow-sm overflow-hidden"
    >
      <button
        onClick={handleGenerate}
        className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-foreground">AI Summary</p>
            <p className="text-[11px] text-muted-foreground">Auto-generated page insights</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
          {!loading && !summary && (
            <span className="text-[11px] text-primary font-medium">Generate</span>
          )}
          {summary && (
            <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
          )}
        </div>
      </button>

      <AnimatePresence>
        {open && (loading || summary) && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 py-3">
              {loading ? (
                <div className="flex items-center justify-center py-8 gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">Analyzing page data...</span>
                </div>
              ) : (
                <div className="text-sm">{renderMarkdown(summary)}</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
