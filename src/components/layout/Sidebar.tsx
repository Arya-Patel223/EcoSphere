import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Factory, Users, Shield, Trophy,
  FileText, Settings, Bell, ChevronLeft, ChevronRight,
  LogOut, User, Building2, ChevronDown, CreditCard,
  Crown, Receipt
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { EcoSphereMark } from '@/components/shared/EcoSphereLogo'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { useEffect } from 'react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Environmental', href: '/environmental', icon: Factory },
  { name: 'Social', href: '/social', icon: Users },
  { name: 'Governance', href: '/governance', icon: Shield },
  { name: 'Gamification', href: '/gamification', icon: Trophy },
  { name: 'Reports', href: '/reports', icon: FileText },
]

const bottomNav = [
  { name: 'Subscription', href: '/subscription', icon: CreditCard },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Notifications', href: '/notifications', icon: Bell },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const [orgName, setOrgName] = useState<string>('')
  const [planLabel, setPlanLabel] = useState<string>('Starter')
  const [trialDays, setTrialDays] = useState<number | null>(null)

  useEffect(() => {
    if (!profile?.organization_id) return
    supabase.from('organizations').select('name, selected_plan, trial_end, logo_url').eq('id', profile.organization_id).single()
      .then(({ data }) => {
        if (data) {
          setOrgName((data as any).name)
          setPlanLabel((data as any).selected_plan || 'starter')
          if ((data as any).trial_end) {
            const trialEnd = (data as any).trial_end as string
            const days = Math.max(0, Math.ceil((new Date(trialEnd).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
            setTrialDays(days)
          }
        }
      })
  }, [profile?.organization_id])

  const isActive = (href: string) =>
    href === '/dashboard' ? location.pathname === href : location.pathname.startsWith(href)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="relative flex h-screen flex-col bg-sidebar text-sidebar-foreground overflow-hidden flex-shrink-0"
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-4 border-b border-sidebar-border/50">
        <EcoSphereMark size={32} />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="text-base font-bold tracking-tight whitespace-nowrap overflow-hidden"
            >
              EcoSphere
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Organization */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-sidebar-border/50">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-sidebar-accent">
              <Building2 className="h-3.5 w-3.5 text-sidebar-foreground/70" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground/90 truncate">{orgName || 'My Organization'}</p>
              <p className="text-[10px] text-sidebar-foreground/50 capitalize">{planLabel} · {profile?.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 no-scrollbar">
        <div className="space-y-0.5 px-2">
          {navigation.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
                {item.name === 'Notifications' && !collapsed && (
                  <Badge className="ml-auto h-4 min-w-4 px-1 text-[10px]" variant="default">3</Badge>
                )}
              </Link>
            )
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-sidebar-border/50 space-y-0.5 px-2">
          {bottomNav.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Profile */}
      <div className="border-t border-sidebar-border/50 p-3">
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-sidebar-accent',
              collapsed && 'justify-center'
            )}
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/30 text-primary">
              <User className="h-4 w-4" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-1 items-center justify-between min-w-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{profile?.full_name || 'User'}</p>
                    <p className="text-[10px] text-sidebar-foreground/50 capitalize">{profile?.role}</p>
                  </div>
                  <ChevronDown className={cn('h-3.5 w-3.5 text-sidebar-foreground/50 transition-transform', profileOpen && 'rotate-180')} />
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {profileOpen && !collapsed && (
            <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg border border-sidebar-border/50 bg-sidebar-accent overflow-hidden shadow-lg">
              <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-sidebar-accent/80 transition-colors"
              >
                <User className="h-3.5 w-3.5" /> View Profile
              </Link>
              <Link
                to="/subscription"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-sidebar-accent/80 transition-colors"
              >
                <CreditCard className="h-3.5 w-3.5" /> Manage Subscription
              </Link>
              {trialDays !== null && trialDays > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-warning-foreground">
                  <Crown className="h-3.5 w-3.5" /> {trialDays} trial days left
                </div>
              )}
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-sidebar-accent/80 transition-colors"
              >
                <Receipt className="h-3.5 w-3.5" /> Billing & Settings
              </Link>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground transition-colors z-10"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </motion.aside>
  )
}
