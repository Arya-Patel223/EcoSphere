import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { User, Mail, Shield, Zap, Star, Camera, Save } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function ProfilePage() {
  const { profile, user, refreshProfile } = useAuth()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ full_name: profile?.full_name || '', status: profile?.status || 'active' })

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('profiles')
        .update({ full_name: form.full_name } as any)
        .eq('id', profile!.id)
      if (error) throw error
    },
    onSuccess: () => {
      refreshProfile()
      toast.success('Profile updated')
    },
    onError: (e: any) => toast.error(e.message),
  })

  const xpProgress = ((profile?.xp_total || 0) % 500) / 500 * 100
  const level = Math.floor((profile?.xp_total || 0) / 500) + 1

  const badges = [
    { name: 'Green Pioneer', icon: '🌿', earned: true },
    { name: 'Eco Champion', icon: '🏆', earned: true },
    { name: 'Community Builder', icon: '👥', earned: true },
    { name: 'Carbon Cutter', icon: '⚡', earned: false },
    { name: 'Compliance Star', icon: '🛡️', earned: false },
    { name: 'ESG Leader', icon: '🌍', earned: false },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" subtitle="Manage your profile information and view your ESG contributions" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-6 shadow-sm text-center"
        >
          <div className="relative inline-block mb-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-primary mx-auto text-2xl font-bold">
              {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <button className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors">
              <Camera className="h-3 w-3" />
            </button>
          </div>
          <h2 className="text-lg font-bold">{profile?.full_name}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <StatusBadge status={profile?.role || 'employee'} />
            <StatusBadge status={profile?.status || 'active'} />
          </div>

          {/* Level & XP */}
          <div className="mt-6 rounded-xl bg-muted/50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">Level {level}</span>
              <span className="text-xs text-muted-foreground">{profile?.xp_total || 0} XP total</span>
            </div>
            <Progress value={xpProgress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {500 - ((profile?.xp_total || 0) % 500)} XP to Level {level + 1}
            </p>
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: 'Total XP', value: (profile?.xp_total || 0).toLocaleString(), icon: Zap, color: 'text-yellow-500' },
              { label: 'Points', value: (profile?.points_balance || 0).toLocaleString(), icon: Star, color: 'text-primary' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-border p-3">
                <stat.icon className={cn('h-4 w-4 mb-1', stat.color)} />
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Edit Profile */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-4"
        >
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold mb-4">Profile Information</h3>
            <div className="space-y-4 max-w-sm">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9" value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 bg-muted/50" value={user?.email || ''} disabled />
                </div>
                <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 bg-muted/50 capitalize" value={profile?.role || 'employee'} disabled />
                </div>
              </div>
              <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
                <Save className="h-4 w-4 mr-2" />
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>

          {/* Badges */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">My Badges</h3>
              <span className="text-xs text-muted-foreground">
                {badges.filter(b => b.earned).length}/{badges.length} earned
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {badges.map((badge, i) => (
                <div key={i} className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all',
                  badge.earned ? 'border-primary/30 bg-primary/5' : 'border-border bg-muted/30 opacity-50 grayscale'
                )}>
                  <span className="text-2xl">{badge.icon}</span>
                  <span className="text-[10px] font-medium line-clamp-2">{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
