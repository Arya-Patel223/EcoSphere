import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, HelpCircle } from 'lucide-react'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { cn } from '@/lib/utils'

interface AskAIButtonProps {
  prompt: string
  label?: string
  variant?: 'button' | 'icon' | 'overlay'
  className?: string
}

export function AskAIButton({ prompt, label = 'Ask EcoSphere AI', variant = 'button', className }: AskAIButtonProps) {
  const { askAI } = useAICopilot()

  if (variant === 'icon') {
    return (
      <button
        onClick={() => askAI(prompt)}
        className={cn(
          'flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all',
          className
        )}
        title={label}
      >
        <Sparkles className="h-3.5 w-3.5" />
      </button>
    )
  }

  if (variant === 'overlay') {
    return (
      <button
        onClick={() => askAI(prompt)}
        className={cn(
          'absolute right-2 top-2 z-10 flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-[11px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-all hover:bg-primary/10',
          className
        )}
      >
        <Sparkles className="h-3 w-3" />
        Ask AI
      </button>
    )
  }

  return (
    <button
      onClick={() => askAI(prompt)}
      className={cn(
        'flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 hover:border-primary/30 transition-all',
        className
      )}
    >
      <Sparkles className="h-3.5 w-3.5" />
      {label}
    </button>
  )
}

// Hover wrapper for charts, tables, KPIs
export function HoverInsight({ prompt, children, className }: { prompt: string; children: React.ReactNode; className?: string }) {
  const { askAI } = useAICopilot()
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={cn('group relative', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
      <AnimatePresence>
        {hovered && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => askAI(prompt)}
            className="absolute right-2 top-2 z-20 flex items-center gap-1.5 rounded-lg border border-primary/20 bg-card/90 backdrop-blur-sm px-2.5 py-1.5 text-[11px] font-medium text-primary shadow-sm hover:bg-primary/10 transition-all"
          >
            <Sparkles className="h-3 w-3" />
            Ask AI
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

// Explain number icon
export function ExplainIcon({ prompt, className }: { prompt: string; className?: string }) {
  const { askAI } = useAICopilot()
  return (
    <button
      onClick={() => askAI(prompt)}
      className={cn(
        'inline-flex items-center justify-center rounded-full p-0.5 text-muted-foreground/50 hover:text-primary hover:bg-primary/5 transition-all',
        className
      )}
      title="Ask AI to explain this"
    >
      <HelpCircle className="h-3 w-3" />
    </button>
  )
}
