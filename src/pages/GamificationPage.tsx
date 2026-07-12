import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  Trophy, Zap, Award, Gift, Crown, Star, Target, Plus,
  Search, CheckCircle, Clock, Users,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUnifiedData } from '@/contexts/UnifiedDataContext'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatsCard } from '@/components/shared/StatsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { PageSummary } from '@/components/ai/PageSummary'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Leaf: () => <span>🌿</span>,
  Award,
  Users,
  Shield: () => <span>🛡️</span>,
  Zap,
  Trophy,
  Globe: () => <span>🌍</span>,
}

function ChallengeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories, addChallenge } = useUnifiedData()
  const [form, setForm] = useState({
    title: '', description: '', xp: '100', difficulty: 'medium',
    category_id: '', deadline: '', evidence_required: 'true',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const challengeCategories = (categories || []).filter((c: any) => c.type === 'challenge')

  const handleSubmit = async () => {
    if (!form.title || !form.category_id) {
      toast.error('Please fill in title and category')
      return
    }
    setIsSubmitting(true)
    try {
      await addChallenge({
        title: form.title,
        description: form.description || null,
        xp: parseInt(form.xp),
        difficulty: form.difficulty as 'easy' | 'medium' | 'hard',
        category_id: form.category_id,
        deadline: form.deadline || null,
        evidence_required: form.evidence_required === 'true',
        status: 'active',
      })
      setForm({ title: '', description: '', xp: '100', difficulty: 'medium', category_id: '', deadline: '', evidence_required: 'true' })
      onClose()
    } catch (e: any) {
      toast.error(e.message || 'Failed to create challenge')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Create Challenge</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input placeholder="Challenge title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="What employees need to do..." value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {challengeCategories.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy (50-150 XP)</SelectItem>
                  <SelectItem value="medium">Medium (150-300 XP)</SelectItem>
                  <SelectItem value="hard">Hard (250-500 XP)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>XP Reward</Label>
              <Input type="number" min="10" value={form.xp} onChange={(e) => setForm({ ...form, xp: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Deadline</Label>
              <Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !form.title}>
            {isSubmitting ? 'Creating...' : 'Create Challenge'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function GamificationPage() {
  const [challengeDialog, setChallengeDialog] = useState(false)
  const [search, setSearch] = useState('')
  const { profile } = useAuth()
  const {
    challenges, badges, rewards, departmentScores, challengeParticipations,
    employeeBadges, isLoading, joinChallenge, redeemReward,
  } = useUnifiedData()

  const activeChallenges = (challenges || []).filter((c: any) => c.status === 'active').length
  const totalXP = profile?.xp_total || 0
  const pointsBalance = profile?.points_balance || 0
  const earnedBadges = employeeBadges?.length || 0

  const filtered = (challenges || []).filter((c: any) =>
    search === '' || c.title.toLowerCase().includes(search.toLowerCase())
  )

  const leaderboardData = (departmentScores || []).slice(0, 6).map((d: any) => ({
    dept: d.departments?.code || d.departments?.name?.slice(0, 6),
    score: d.total_score,
  }))

  const { updateChallengeProgress } = useUnifiedData()
  const handleJoin = async (challengeId: string) => {
    try {
      await joinChallenge(challengeId)
    } catch (e: any) {
      toast.error(e.message?.includes('unique') ? 'Already joined this challenge' : e.message)
    }
  }

  const handleRedeem = async (rewardId: string, pointsCost: number) => {
    if (pointsBalance < pointsCost) {
      toast.error('Insufficient points balance')
      return
    }
    try {
      await redeemReward(rewardId, pointsCost)
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gamification"
        subtitle="Earn XP, complete challenges, unlock badges, and redeem rewards"
        actions={
          ['admin', 'manager'].includes(profile?.role || '') ? (
            <Button size="sm" onClick={() => setChallengeDialog(true)}>
              <Plus className="h-4 w-4 mr-2" /> New Challenge
            </Button>
          ) : null
        }
      />

      {/* My Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="My XP" value={totalXP.toLocaleString()} subtitle="total experience"
          icon={Zap} iconColor="text-yellow-500" trend={{ value: 8, label: 'this month' }} delay={0} />
        <StatsCard title="Points Balance" value={pointsBalance} subtitle="redeemable points"
          icon={Star} iconColor="text-eco" delay={0.05} />
        <StatsCard title="Badges Earned" value={earnedBadges} subtitle={`of ${(badges || []).length} total`}
          icon={Award} iconColor="text-social" delay={0.1} />
        <StatsCard title="Active Challenges" value={activeChallenges} subtitle="available to join"
          icon={Trophy} iconColor="text-gov" delay={0.15} />
      </div>

      <Tabs defaultValue="challenges">
        <TabsList>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        {/* Challenges */}
        <TabsContent value="challenges" className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search challenges..." className="pl-9" value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="col-span-3 flex flex-col items-center justify-center py-16 gap-3">
                <Trophy className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No challenges found</p>
              </div>
            ) : (
              filtered.map((challenge: any) => {
                const myParticipation = (challengeParticipations || []).find(
                  (p: any) => p.challenge_id === challenge.id && p.employee_id === profile?.id
                )
                return (
                  <motion.div key={challenge.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-border bg-card p-5 shadow-sm card-hover flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-lg',
                          challenge.difficulty === 'easy' ? 'bg-success/10' :
                            challenge.difficulty === 'medium' ? 'bg-warning/10' : 'bg-destructive/10'
                        )}>
                          <Zap className={cn('h-4 w-4',
                            challenge.difficulty === 'easy' ? 'text-success' :
                              challenge.difficulty === 'medium' ? 'text-warning-foreground' : 'text-destructive'
                          )} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold line-clamp-1">{challenge.title}</p>
                          <p className="text-xs text-muted-foreground">{challenge.categories?.name}</p>
                        </div>
                      </div>
                      <StatusBadge status={challenge.status} />
                    </div>
                    {challenge.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 flex-1">{challenge.description}</p>
                    )}
                    {myParticipation && (
                      <div className="mt-3 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Your progress</span>
                          <span className="font-medium">{myParticipation.progress}%</span>
                        </div>
                        <div className={cn('h-1.5 rounded-full overflow-hidden', myParticipation.progress >= 100 && 'glossy-alert')}>
                          {myParticipation.progress < 100 && <Progress value={myParticipation.progress} className="h-1.5" />}
                          {myParticipation.progress >= 100 && <div className="h-1.5 rounded-full bg-white/30" style={{ width: '100%' }} />}
                        </div>
                      </div>
                    )}
                    <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 font-semibold text-eco">
                          <Zap className="h-3 w-3" /> {challenge.xp} XP
                        </span>
                        <StatusBadge status={challenge.difficulty} />
                      </div>
                      {challenge.status === 'active' && !myParticipation && (
                        <Button size="sm" variant="outline" className="h-7 text-xs"
                          onClick={() => handleJoin(challenge.id)}>
                          Join
                        </Button>
                      )}
                      {myParticipation && myParticipation.progress < 100 && (
                        <Button size="sm" variant="outline" className="h-7 text-xs"
                          onClick={async () => {
                            try {
                              await updateChallengeProgress(myParticipation.id, Math.min(100, myParticipation.progress + 25))
                            } catch (e: any) { toast.error(e.message) }
                          }}>
                          +25%
                        </Button>
                      )}
                    </div>
                    {challenge.deadline && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Due {new Date(challenge.deadline).toLocaleDateString()}
                      </div>
                    )}
                  </motion.div>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Badges */}
        <TabsContent value="badges">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {(badges || []).map((badge: any) => {
              const unlocked = (employeeBadges || []).some((eb: any) => eb.badge_id === badge.id)
              const BadgeIcon = ICON_MAP[badge.icon] || Award
              return (
                <motion.div key={badge.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    'rounded-xl border p-5 text-center shadow-sm transition-all',
                    unlocked
                      ? 'border-eco/30 bg-eco/5'
                      : 'border-border bg-card opacity-60 grayscale'
                  )}>
                  <div className={cn(
                    'mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full',
                    unlocked ? 'bg-eco/20' : 'bg-muted'
                  )}>
                    <BadgeIcon className={cn('h-7 w-7', unlocked ? 'text-eco' : 'text-muted-foreground')} />
                  </div>
                  <p className="text-sm font-semibold">{badge.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{badge.description}</p>
                  <div className="mt-3">
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                        <CheckCircle className="h-3 w-3" /> Earned
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Requires: {badge.unlock_rule_value} {badge.unlock_rule_type.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        {/* Rewards */}
        <TabsContent value="rewards">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(rewards || []).map((reward: any) => {
              const canRedeem = pointsBalance >= reward.points_required
              return (
                <motion.div key={reward.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-social/10">
                        <Gift className="h-5 w-5 text-social" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{reward.name}</p>
                        <p className="text-xs text-muted-foreground">{reward.stock} in stock</p>
                      </div>
                    </div>
                    <StatusBadge status={reward.status} />
                  </div>
                  {reward.description && (
                    <p className="text-xs text-muted-foreground mb-3">{reward.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-bold">{reward.points_required} pts</span>
                    </div>
                    <Button size="sm" disabled={!canRedeem || reward.status !== 'active'}
                      onClick={() => handleRedeem(reward.id, reward.points_required)}
                      className={cn('h-8 text-xs', !canRedeem && 'opacity-50')}>
                      {canRedeem ? 'Redeem' : 'Need more points'}
                    </Button>
                  </div>
                  {!canRedeem && reward.status === 'active' && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Need {reward.points_required - pointsBalance} more points
                    </p>
                  )}
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        {/* Leaderboard */}
        <TabsContent value="leaderboard" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Dept Leaderboard */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Department ESG Leaderboard</h3>
              <div className="space-y-3">
                {(departmentScores || []).map((dept: any, i: number) => (
                  <div key={dept.id} className="flex items-center gap-3">
                    <div className={cn(
                      'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      i === 0 ? 'bg-yellow-100 text-yellow-700' :
                        i === 1 ? 'bg-slate-100 text-slate-600' :
                          i === 2 ? 'bg-orange-100 text-orange-700' :
                            'bg-muted text-muted-foreground'
                    )}>
                      {i === 0 ? <Crown className="h-3.5 w-3.5" /> : i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium truncate">{dept.departments?.name}</span>
                        <span className="text-sm font-bold ml-2">{dept.total_score.toFixed(1)}</span>
                      </div>
                      <Progress value={dept.total_score} className="h-1.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">ESG Score Comparison</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={leaderboardData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="dept" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={50} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }}
                      formatter={(v: any) => [v.toFixed(1), 'ESG Score']} />
                    <Bar dataKey="score" fill="var(--eco)" radius={[0, 4, 4, 0]} name="Score" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ChallengeDialog open={challengeDialog} onClose={() => setChallengeDialog(false)} />
      <PageSummary page="/gamification" />
    </div>
  )
}
