import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, FileText, Factory, ShieldAlert, Building2,
  Target, BarChart3, Trophy, TrendingUp, Zap, ArrowRight
} from 'lucide-react'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Command {
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  action: () => void
  category: 'navigate' | 'ai'
}

export function AICommandPalette() {
  const { isCommandPaletteOpen, setCommandPaletteOpen, askAI } = useAICopilot()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const commands: Command[] = [
    { label: 'Generate Report', description: 'Create executive ESG report', icon: FileText, category: 'ai', action: () => { askAI('Generate a comprehensive executive ESG report.'); setCommandPaletteOpen(false) } },
    { label: 'Open Carbon Analysis', description: 'Analyze carbon emissions', icon: Factory, category: 'ai', action: () => { askAI('Analyze our carbon emissions. What are the largest emission sources and reduction opportunities?'); setCommandPaletteOpen(false) } },
    { label: 'Find Compliance Issues', description: 'List compliance risks', icon: ShieldAlert, category: 'ai', action: () => { askAI('What compliance risks exist right now? List overdue audits and open compliance issues.'); setCommandPaletteOpen(false) } },
    { label: 'Show Top Departments', description: 'Rank departments by ESG', icon: Building2, category: 'ai', action: () => { askAI('Compare all departments and rank them by ESG performance.'); setCommandPaletteOpen(false) } },
    { label: 'Create ESG Goal', description: 'Navigate to environmental goals', icon: Target, category: 'navigate', action: () => { navigate('/environmental'); setCommandPaletteOpen(false) } },
    { label: 'Predict Next Month', description: 'AI forecast ESG score', icon: TrendingUp, category: 'ai', action: () => { askAI('Based on current trends, predict next month\'s ESG score with confidence level.'); setCommandPaletteOpen(false) } },
    { label: 'Open Analytics', description: 'View reports page', icon: BarChart3, category: 'navigate', action: () => { navigate('/reports'); setCommandPaletteOpen(false) } },
    { label: 'View Challenges', description: 'Open gamification page', icon: Trophy, category: 'navigate', action: () => { navigate('/gamification'); setCommandPaletteOpen(false) } },
    { label: 'View Carbon Dashboard', description: 'Open environmental page', icon: Factory, category: 'navigate', action: () => { navigate('/environmental'); setCommandPaletteOpen(false) } },
    { label: 'Open Governance', description: 'View policies and audits', icon: ShieldAlert, category: 'navigate', action: () => { navigate('/governance'); setCommandPaletteOpen(false) } },
    { label: 'Recommend Improvements', description: 'AI suggests ESG improvements', icon: Zap, category: 'ai', action: () => { askAI('Suggest specific ways to improve our ESG score. Rank recommendations by estimated impact.'); setCommandPaletteOpen(false) } },
  ]

  const filtered = commands.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.description.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isCommandPaletteOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!isCommandPaletteOpen) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].action()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isCommandPaletteOpen, filtered, selectedIndex])

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-1/2 top-[20%] z-[90] w-[90%] max-w-xl -translate-x-1/2 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0) }}
                placeholder="Type a command or ask EcoSphere AI..."
                className="border-0 bg-transparent p-0 focus-visible:ring-0 text-sm"
              />
              <kbd className="text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5">ESC</kbd>
            </div>

            {/* Results */}
            <div className="max-h-[400px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">No commands found</div>
              ) : (
                filtered.map((cmd, i) => (
                  <button
                    key={cmd.label}
                    onClick={() => cmd.action()}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                      i === selectedIndex ? 'bg-primary/10' : 'hover:bg-muted/50'
                    )}
                  >
                    <div className={cn(
                      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                      cmd.category === 'ai' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    )}>
                      <cmd.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{cmd.label}</p>
                      <p className="text-xs text-muted-foreground">{cmd.description}</p>
                    </div>
                    {cmd.category === 'ai' && (
                      <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">AI</span>
                    )}
                    <ArrowRight className={cn('h-3.5 w-3.5', i === selectedIndex ? 'text-primary' : 'text-muted-foreground/50')} />
                  </button>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-border px-4 py-2 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>EcoSphere AI Command Center</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><kbd className="border border-border rounded px-1">↑↓</kbd> Navigate</span>
                <span className="flex items-center gap-1"><kbd className="border border-border rounded px-1">↵</kbd> Select</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
