import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Bot, User, AlertCircle, Sparkles, ArrowRight, Gauge } from 'lucide-react'
import { renderMarkdown } from './MarkdownRenderer'
import { AIChartRenderer } from './AIChartRenderer'
import { extractActions, getFollowUpSuggestions, ACTION_ICONS } from '@/lib/ai/AIActions'
import { generateChartData } from '@/lib/ai/AIService'
import type { ChatMessage } from '@/lib/ai/AIService'
import { useAICopilot } from '@/contexts/AICopilotContext'
import { cn } from '@/lib/utils'

interface ChatMessageItemProps {
  message: ChatMessage
  onFollowUp?: (prompt: string) => void
  isLast?: boolean
}

export function ChatMessageItem({ message, onFollowUp, isLast }: ChatMessageItemProps) {
  const isUser = message.role === 'user'
  const navigate = useNavigate()
  const { askAI, esgContext } = useAICopilot()

  const actions = !isUser && !message.isLoading && !message.error ? extractActions(message.content) : []
  const followUps = !isUser && !message.isLoading && !message.error && isLast ? getFollowUpSuggestions(message.content) : []
  const chartData = !isUser && !message.isLoading && !message.error ? generateChartData(message.content, esgContext) : null

  const handleAction = (action: typeof actions[0]) => {
    if (action.action === 'navigate' && action.href) {
      navigate(action.href)
    } else if (action.action === 'ask' && action.prompt) {
      onFollowUp?.(action.prompt)
    } else if (action.action === 'generate' && action.prompt) {
      onFollowUp?.(action.prompt)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-2.5', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg',
          isUser
            ? 'bg-primary text-primary-foreground'
            : message.error
              ? 'bg-destructive/10 text-destructive'
              : 'bg-gradient-to-br from-primary/20 to-primary/5 text-primary border border-primary/20'
        )}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message bubble */}
      <div className={cn('max-w-[85%]', isUser ? '' : 'w-full max-w-[90%]')}>
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5',
            isUser
              ? 'bg-primary text-primary-foreground rounded-tr-md'
              : message.error
                ? 'bg-destructive/5 text-destructive border border-destructive/20 rounded-tl-md'
                : 'bg-muted/60 text-foreground rounded-tl-md'
          )}
        >
          {message.isLoading ? (
            <TypingIndicator />
          ) : message.error ? (
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {message.content}
            </div>
          ) : isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="text-sm">
              {renderMarkdown(message.content)}
              {chartData && <AIChartRenderer chart={chartData} />}
            </div>
          )}
        </div>

        {/* Confidence score */}
        {!isUser && !message.isLoading && !message.error && message.confidence !== undefined && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Gauge className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Confidence</span>
              <div className="flex items-center gap-1">
                <div className="h-1.5 w-12 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      message.confidence >= 75 ? 'bg-success' : message.confidence >= 50 ? 'bg-warning' : 'bg-destructive'
                    )}
                    style={{ width: `${message.confidence}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground">{message.confidence}%</span>
              </div>
              {message.confidence < 50 && (
                <span className="text-[10px] text-muted-foreground/70">· Some data unavailable</span>
              )}
            </div>
            {message.page && (
              <span className="text-[10px] text-muted-foreground/50">· Context: {message.page}</span>
            )}
          </div>
        )}

        {/* Action buttons */}
        {actions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {actions.map((action) => {
              const Icon = ACTION_ICONS[action.icon] || ArrowRight
              return (
                <button
                  key={action.label}
                  onClick={() => handleAction(action)}
                  className="group flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-[11px] font-medium text-primary hover:bg-primary/10 hover:border-primary/30 transition-all"
                >
                  <Icon className="h-3 w-3" />
                  {action.label}
                  <ArrowRight className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              )
            })}
          </div>
        )}

        {/* Follow-up suggestions */}
        {followUps.length > 0 && isLast && (
          <div className="mt-2">
            <div className="flex items-center gap-1 mb-1.5">
              <Sparkles className="h-3 w-3 text-primary/60" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Suggested follow-ups</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {followUps.map((s) => (
                <button
                  key={s}
                  onClick={() => onFollowUp?.(s)}
                  className="rounded-full border border-border bg-muted/30 px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary/30 hover:text-primary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
