import { useState, useRef, useEffect, type KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Send, Sparkles, Mic, MicOff, Play, Square,
  Zap, TrendingUp, ShieldAlert, Factory, BarChart3,
  Target, Users, Trophy, Gauge, Activity, Keyboard,
} from 'lucide-react'
import { useAIChat } from '@/hooks/use-ai-chat'
import { ChatMessageItem } from './ChatMessageItem'
import { ExecutiveReportButton } from './ExecutiveReportButton'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const SUGGESTED_PROMPTS = [
  { icon: Zap, label: 'What compliance risks exist?', prompt: 'What compliance risks exist right now? List overdue audits and open compliance issues.' },
  { icon: TrendingUp, label: 'Predict next month ESG', prompt: 'Based on current trends, predict next month\'s ESG score with confidence level.' },
  { icon: Factory, label: 'Analyze carbon emissions', prompt: 'Analyze our carbon emissions. What are the largest emission sources and reduction opportunities?' },
  { icon: BarChart3, label: 'Compare departments', prompt: 'Compare all departments and rank them by ESG performance.' },
  { icon: Target, label: 'Recommend improvements', prompt: 'Suggest specific ways to improve our ESG score. Rank recommendations by estimated impact.' },
  { icon: ShieldAlert, label: 'Show governance risks', prompt: 'What are the top governance risks? Show overdue audits and policy gaps.' },
  { icon: Users, label: 'CSR participation analysis', prompt: 'Analyze CSR participation trends. Which departments are most engaged?' },
  { icon: Trophy, label: 'Challenge performance', prompt: 'Show challenge participation and completion rates. What\'s the engagement trend?' },
]

const DEMO_SLIDES = [
  { route: '/dashboard', prompt: 'Provide an executive overview of our ESG performance with key metrics and risks.', label: 'Dashboard Overview' },
  { route: '/environmental', prompt: 'Analyze carbon emissions trends and identify the top emission sources.', label: 'Environmental Analysis' },
  { route: '/social', prompt: 'Summarize social performance including CSR participation and training completion.', label: 'Social Impact' },
  { route: '/governance', prompt: 'What compliance issues need attention? Show overdue audits and policies.', label: 'Governance Risks' },
  { route: '/gamification', prompt: 'Show challenge engagement, badges earned, and leaderboard standings.', label: 'Gamification' },
  { route: '/reports', prompt: 'Generate a summary of key ESG metrics suitable for board reporting.', label: 'Executive Report' },
  { route: '/dashboard', prompt: 'Recommend three specific actions to improve our ESG score this quarter.', label: 'AI Recommendations' },
]

export function CopilotPanel() {
  const {
    messages, isOpen, setIsOpen, isLoading, contextLoading,
    confidence, currentPage, pageLabel, voiceMode, toggleVoiceMode,
    scrollRef, sendMessage, clearChat,
  } = useAIChat()

  const { isDemoMode, setDemoMode } = useAICopilot()
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<any>(null)
  const demoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const demoSlideRef = useRef(0)

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  // Voice mode
  useEffect(() => {
    if (!voiceMode) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
        recognitionRef.current = null
      }
      return
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) {
      toast.error('Voice mode not supported in this browser')
      toggleVoiceMode()
      return
    }

    const recognition = new SR()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('')
      setInput(transcript)
      if (event.results[0]?.isFinal) {
        sendMessage(transcript)
        setInput('')
      }
    }

    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech') {
        toast.error('Voice recognition error: ' + event.error)
      }
    }

    recognitionRef.current = recognition
    recognition.start()

    return () => {
      recognition.stop()
    }
  }, [voiceMode])

  // Demo mode
  useEffect(() => {
    if (!isDemoMode) {
      if (demoTimerRef.current) {
        clearInterval(demoTimerRef.current)
        demoTimerRef.current = null
      }
      return
    }

    demoSlideRef.current = 0
    const runSlide = () => {
      const slide = DEMO_SLIDES[demoSlideRef.current % DEMO_SLIDES.length]
      window.history.pushState({}, '', slide.route)
      window.dispatchEvent(new PopStateEvent('popstate'))
      setTimeout(() => sendMessage(slide.prompt), 1500)
      demoSlideRef.current++
    }

    runSlide()
    demoTimerRef.current = setInterval(runSlide, 12000)

    return () => {
      if (demoTimerRef.current) clearInterval(demoTimerRef.current)
    }
  }, [isDemoMode])

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return
    sendMessage(input)
    setInput('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] lg:bg-transparent lg:backdrop-blur-0"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l border-border bg-card/95 backdrop-blur-xl shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h2 className="text-sm font-bold">EcoSphere AI</h2>
                  <p className="text-[10px] text-muted-foreground">Sustainability Copilot</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleVoiceMode}
                  title="Toggle voice mode"
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
                    voiceMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {voiceMode ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => setDemoMode(!isDemoMode)}
                  title="Toggle demo mode"
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
                    isDemoMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {isDemoMode ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live Status Bar */}
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  {contextLoading && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40" />
                  )}
                  <span className={cn(
                    'relative inline-flex h-2 w-2 rounded-full',
                    contextLoading ? 'bg-warning' : 'bg-success'
                  )} />
                </span>
                <span className="text-[10px] font-medium text-muted-foreground">
                  {contextLoading ? 'Loading context...' : 'Ready · Context Loaded'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {confidence && (
                  <div className="flex items-center gap-1">
                    <Gauge className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">{confidence.score}%</span>
                    <div className="h-1 w-10 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          confidence.score >= 75 ? 'bg-success' : confidence.score >= 50 ? 'bg-warning' : 'bg-destructive'
                        )}
                        style={{ width: `${confidence.score}%` }}
                      />
                    </div>
                  </div>
                )}
                <span className="text-[10px] text-muted-foreground/50">· {pageLabel}</span>
              </div>
            </div>

            {/* Demo mode banner */}
            {isDemoMode && (
              <div className="flex items-center justify-between bg-primary/5 border-b border-primary/20 px-4 py-2">
                <div className="flex items-center gap-2">
                  <Play className="h-3 w-3 text-primary animate-pulse" />
                  <span className="text-[11px] font-medium text-primary">Demo Mode Active</span>
                </div>
                <button
                  onClick={() => setDemoMode(false)}
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                    <Sparkles className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Ask EcoSphere AI</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-[260px]">
                      Your AI sustainability copilot. Ask about ESG metrics, carbon emissions, compliance risks, and more.
                    </p>
                  </div>
                  {/* Suggested prompts */}
                  <div className="w-full space-y-1.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Activity className="h-3 w-3 text-primary/60" />
                      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Suggested prompts</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {SUGGESTED_PROMPTS.map((p) => (
                        <button
                          key={p.label}
                          onClick={() => sendMessage(p.prompt)}
                          className="group flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-left hover:border-primary/30 hover:bg-primary/5 transition-all"
                        >
                          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <p.icon className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <span className="text-xs font-medium text-foreground">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <ChatMessageItem
                    key={msg.id}
                    message={msg}
                    isLast={i === messages.length - 1}
                    onFollowUp={(p) => sendMessage(p)}
                  />
                ))
              )}
            </div>

            {/* Executive Report Button */}
            <div className="border-t border-border px-4 py-2.5">
              <ExecutiveReportButton />
            </div>

            {/* Ctrl+K hint */}
            <div className="flex items-center justify-center gap-1.5 pb-1">
              <Keyboard className="h-3 w-3 text-muted-foreground/40" />
              <span className="text-[10px] text-muted-foreground/40">Press Ctrl+K for command palette</span>
            </div>

            {/* Input */}
            <div className="border-t border-border px-4 py-3">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={voiceMode ? 'Listening...' : 'Ask about ESG, carbon, compliance...'}
                    rows={1}
                    className="w-full resize-none rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 max-h-32"
                    disabled={isLoading}
                  />
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={!input.trim() || isLoading}
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              {messages.length > 0 && (
                <button
                  onClick={clearChat}
                  className="mt-2 text-[10px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                >
                  Clear conversation
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
