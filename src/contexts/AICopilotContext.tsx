import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { fetchESGContext, calculateConfidence, type ESGContext } from '@/lib/ai/AIService'

interface AIContextType {
  isPanelOpen: boolean
  openPanel: () => void
  closePanel: () => void
  togglePanel: () => void
  askAI: (prompt: string) => void
  pendingPrompt: string | null
  clearPendingPrompt: () => void
  esgContext: ESGContext | null
  contextLoading: boolean
  refreshContext: () => void
  currentPage: string
  pageLabel: string
  confidence: { score: number; label: string; details: string } | null
  voiceMode: boolean
  toggleVoiceMode: () => void
  isCommandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void
  isDemoMode: boolean
  setDemoMode: (open: boolean) => void
}

const AICopilotContext = createContext<AIContextType | undefined>(undefined)

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/environmental': 'Environmental Dashboard',
  '/social': 'Social Dashboard',
  '/governance': 'Governance Dashboard',
  '/gamification': 'Gamification',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/profile': 'Profile',
  '/notifications': 'Notifications',
}

export function AICopilotProvider({ children }: { children: React.ReactNode }) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null)
  const [esgContext, setEsgContext] = useState<ESGContext | null>(null)
  const [contextLoading, setContextLoading] = useState(false)
  const [confidence, setConfidence] = useState<{ score: number; label: string; details: string } | null>(null)
  const [voiceMode, setVoiceMode] = useState(false)
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [isDemoMode, setDemoMode] = useState(false)
  const location = useLocation()
  const currentPage = location.pathname
  const pageLabel = PAGE_LABELS[currentPage] || 'Dashboard'

  const loadContext = useCallback(() => {
    if (contextLoading) return
    setContextLoading(true)
    fetchESGContext()
      .then((ctx) => {
        setEsgContext(ctx)
        setConfidence(calculateConfidence(ctx))
      })
      .catch((err) => console.error('Failed to load ESG context:', err))
      .finally(() => setContextLoading(false))
  }, [])

  useEffect(() => {
    loadContext()
  }, [loadContext])

  const refreshContext = useCallback(() => {
    loadContext()
  }, [loadContext])

  const openPanel = useCallback(() => setIsPanelOpen(true), [])
  const closePanel = useCallback(() => setIsPanelOpen(false), [])
  const togglePanel = useCallback(() => setIsPanelOpen((p) => !p), [])

  const askAI = useCallback((prompt: string) => {
    setPendingPrompt(prompt)
    setIsPanelOpen(true)
  }, [])

  const clearPendingPrompt = useCallback(() => setPendingPrompt(null), [])

  const toggleVoiceMode = useCallback(() => setVoiceMode((v) => !v), [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <AICopilotContext.Provider value={{
      isPanelOpen, openPanel, closePanel, togglePanel,
      askAI, pendingPrompt, clearPendingPrompt,
      esgContext, contextLoading, refreshContext,
      currentPage, pageLabel,
      confidence,
      voiceMode, toggleVoiceMode,
      isCommandPaletteOpen, setCommandPaletteOpen,
      isDemoMode, setDemoMode,
    }}>
      {children}
    </AICopilotContext.Provider>
  )
}

export function useAICopilot() {
  const ctx = useContext(AICopilotContext)
  if (!ctx) throw new Error('useAICopilot must be used within AICopilotProvider')
  return ctx
}
