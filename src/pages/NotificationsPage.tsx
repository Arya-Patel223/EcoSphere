import { motion } from 'framer-motion'
import { Bell, Check, CheckCheck, AlertTriangle, Trophy, Shield, Users, Zap, Clock, Award } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const eventConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  challenge_approved: { icon: Trophy, color: 'text-eco', bg: 'bg-eco/10' },
  challenge_rejected: { icon: AlertTriangle, color: 'text-alert', bg: 'bg-alert/10' },
  badge_awarded: { icon: Award, color: 'text-social', bg: 'bg-social/10' },
  compliance_issue_assigned: { icon: Shield, color: 'text-gov', bg: 'bg-gov/10' },
  policy_published: { icon: Shield, color: 'text-gov', bg: 'bg-gov/10' },
  participation_submitted: { icon: Users, color: 'text-social', bg: 'bg-social/10' },
  reward_redeemed: { icon: Zap, color: 'text-warning-foreground', bg: 'bg-warning/10' },
  audit_scheduled: { icon: Clock, color: 'text-gov', bg: 'bg-gov/10' },
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  return `${mins}m ago`
}

export default function NotificationsPage() {
  const { profile } = useAuth()
  const { notifications, isLoading, markNotificationRead, markAllNotificationsRead } = useUnifiedData()

  const userNotifications = (notifications || []).filter((n: any) => n.recipient_id === profile?.id)
  const unreadCount = userNotifications.filter((n: any) => !n.read_at).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on ESG activities, approvals, and important events"
        actions={
          <Button variant="outline" size="sm" onClick={() => markAllNotificationsRead()}
            disabled={unreadCount === 0}>
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark all read
          </Button>
        }
      />

      {unreadCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className={cn(
            'flex items-center gap-2 rounded-xl border px-4 py-3 text-sm',
            unreadCount > 3 ? 'border-alert/30 bg-alert/5' : 'border-eco/30 bg-eco/5'
          )}
        >
          <Bell className={cn('h-4 w-4', unreadCount > 3 ? 'text-alert' : 'text-eco')} />
          <span>You have <strong>{unreadCount} unread</strong> notification{unreadCount > 1 ? 's' : ''}</span>
        </motion.div>
      )}

      <div className="space-y-2">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="rounded-xl border bg-card p-4 flex gap-4">
              <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))
        ) : userNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">You're all caught up!</p>
            <p className="text-sm text-muted-foreground">No notifications at this time.</p>
          </div>
        ) : (
          userNotifications.map((notif: any, i: number) => {
            const config = eventConfig[notif.event_type] || { icon: Bell, color: 'text-muted-foreground', bg: 'bg-muted' }
            const Icon = config.icon
            const isUnread = !notif.read_at
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className={cn(
                  'flex items-start gap-4 rounded-xl border p-4 transition-all',
                  isUnread
                    ? 'border-eco/20 bg-eco/5'
                    : 'border-border bg-card'
                )}
              >
                <div className={cn(
                  'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
                  isUnread ? config.bg : 'bg-muted'
                )}>
                  <Icon className={cn('h-5 w-5', isUnread ? config.color : 'text-muted-foreground')} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm', isUnread ? 'font-medium' : 'text-muted-foreground')}>
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-muted-foreground">{timeAgo(notif.created_at)}</span>
                    {isUnread && <span className="flex h-2 w-2 rounded-full bg-eco" />}
                  </div>
                </div>
                {isUnread && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0"
                    onClick={() => markNotificationRead(notif.id)}>
                    <Check className="h-4 w-4" />
                  </Button>
                )}
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
