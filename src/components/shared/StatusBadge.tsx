import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  className?: string
}

const statusMap: Record<string, { label: string; class: string }> = {
  active: { label: 'Active', class: 'bg-success/10 text-success border-success/20' },
  completed: { label: 'Completed', class: 'bg-primary/10 text-primary border-primary/20' },
  planned: { label: 'Planned', class: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400' },
  draft: { label: 'Draft', class: 'bg-muted text-muted-foreground border-border' },
  archived: { label: 'Archived', class: 'bg-muted text-muted-foreground border-border' },
  cancelled: { label: 'Cancelled', class: 'bg-destructive/10 text-destructive border-destructive/20' },
  published: { label: 'Published', class: 'bg-success/10 text-success border-success/20' },
  pending: { label: 'Pending', class: 'bg-warning/10 text-warning-foreground border-warning/20' },
  approved: { label: 'Approved', class: 'bg-success/10 text-success border-success/20' },
  rejected: { label: 'Rejected', class: 'bg-destructive/10 text-destructive border-destructive/20' },
  open: { label: 'Open', class: 'bg-warning/10 text-warning-foreground border-warning/20' },
  resolved: { label: 'Resolved', class: 'bg-success/10 text-success border-success/20' },
  in_progress: { label: 'In Progress', class: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400' },
  overdue: { label: 'Overdue', class: 'bg-destructive/10 text-destructive border-destructive/20' },
  scheduled: { label: 'Scheduled', class: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400' },
  under_review: { label: 'Under Review', class: 'bg-warning/10 text-warning-foreground border-warning/20' },
  achieved: { label: 'Achieved', class: 'bg-success/10 text-success border-success/20' },
  missed: { label: 'Missed', class: 'bg-destructive/10 text-destructive border-destructive/20' },
  easy: { label: 'Easy', class: 'bg-success/10 text-success border-success/20' },
  medium: { label: 'Medium', class: 'bg-warning/10 text-warning-foreground border-warning/20' },
  hard: { label: 'Hard', class: 'bg-destructive/10 text-destructive border-destructive/20' },
  low: { label: 'Low', class: 'bg-success/10 text-success border-success/20' },
  high: { label: 'High', class: 'bg-warning/10 text-warning-foreground border-warning/20' },
  critical: { label: 'Critical', class: 'bg-destructive/10 text-destructive border-destructive/20' },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const s = statusMap[status] ?? { label: status, class: 'bg-muted text-muted-foreground border-border' }
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium', s.class, className)}>
      {s.label}
    </span>
  )
}
