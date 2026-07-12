import { useState, useCallback, useRef, useEffect } from 'react'
import { sendChatMessage, fetchESGContext, calculateConfidence, type ChatMessage, type ESGContext } from '@/lib/ai/AIService'
import { useAICopilot } from '@/contexts/AICopilotContext'

export function useAIChat() {
  const copilotCtx = useAICopilot()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const contextRef = useRef<ESGContext | null>(null)

  // Sync context from copilot provider
  useEffect(() => {
    if (copilotCtx.esgContext) {
      contextRef.current = copilotCtx.esgContext
    }
  }, [copilotCtx.esgContext])

  // Handle pending prompts from external components (cards, charts, etc.)
  useEffect(() => {
    if (copilotCtx.pendingPrompt) {
      sendMessage(copilotCtx.pendingPrompt)
      copilotCtx.clearPendingPrompt()
    }
  }, [copilotCtx.pendingPrompt, copilotCtx.clearPendingPrompt])

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
      page: copilotCtx.currentPage,
    }

    const loadingMsg: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isLoading: true,
    }

    setMessages((prev) => [...prev, userMsg, loadingMsg])
    setIsLoading(true)

    try {
      let ctx = contextRef.current
      if (!ctx) {
        ctx = await fetchESGContext()
        contextRef.current = ctx
      }

      const history = messages.filter((m) => !m.isLoading && !m.error)
      const response = await sendChatMessage(text, history, ctx)

      const conf = calculateConfidence(ctx)

      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? { ...m, content: response, isLoading: false, confidence: conf.score, confidenceLabel: conf.label, page: copilotCtx.currentPage }
            : m
        )
      )
    } catch (error) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? { ...m, content: 'AI unavailable. Please try again later.', isLoading: false, error: true }
            : m
        )
      )
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, messages, copilotCtx.currentPage])

  const clearChat = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    isOpen: copilotCtx.isPanelOpen,
    setIsOpen: (open: boolean) => open ? copilotCtx.openPanel() : copilotCtx.closePanel(),
    isLoading,
    context: copilotCtx.esgContext,
    contextLoading: copilotCtx.contextLoading,
    confidence: copilotCtx.confidence,
    currentPage: copilotCtx.currentPage,
    pageLabel: copilotCtx.pageLabel,
    voiceMode: copilotCtx.voiceMode,
    toggleVoiceMode: copilotCtx.toggleVoiceMode,
    scrollRef,
    sendMessage,
    clearChat,
  }
}
