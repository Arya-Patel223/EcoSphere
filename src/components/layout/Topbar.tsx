import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Search, Bell, Menu, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface TopbarProps {
  onMobileMenuToggle: () => void
  mobileMenuOpen: boolean
}

function getBreadcrumb(pathname: string): { label: string; href: string }[] {
  const segments = pathname.split('/').filter(Boolean)
  const crumbs = [{ label: 'EcoSphere', href: '/dashboard' }]
  const labelMap: Record<string, string> = {
    dashboard: 'Dashboard', environmental: 'Environmental', social: 'Social',
    governance: 'Governance', gamification: 'Gamification', reports: 'Reports',
    settings: 'Settings', notifications: 'Notifications', profile: 'Profile',
  }
  let path = ''
  for (const seg of segments) {
    path += `/${seg}`
    crumbs.push({ label: labelMap[seg] || seg, href: path })
  }
  return crumbs
}

export function Topbar({ onMobileMenuToggle, mobileMenuOpen }: TopbarProps) {
  const { profile } = useAuth()
  const location = useLocation()
  const [searchFocused, setSearchFocused] = useState(false)
  const crumbs = getBreadcrumb(location.pathname)

  const pageTitle = crumbs[crumbs.length - 1]?.label || 'Dashboard'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/95 backdrop-blur-sm px-4 lg:px-6">
      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMobileMenuToggle}
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Breadcrumb */}
      <div className="hidden lg:flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground">/</span>}
            {i === crumbs.length - 1 ? (
              <span className="font-semibold text-foreground">{crumb.label}</span>
            ) : (
              <Link to={crumb.href} className="text-muted-foreground hover:text-foreground transition-colors">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </div>

      {/* Mobile title */}
      <h1 className="lg:hidden text-base font-semibold">{pageTitle}</h1>

      {/* Search */}
      <div className={cn(
        'ml-auto flex items-center gap-1 rounded-lg border transition-all duration-200',
        searchFocused ? 'border-ring bg-background shadow-sm w-72' : 'border-border bg-muted/50 w-48 lg:w-60'
      )}>
        <Search className="ml-3 h-4 w-4 flex-shrink-0 text-muted-foreground" />
        <Input
          placeholder="Search..."
          className="h-8 border-0 bg-transparent px-2 text-sm shadow-none focus-visible:ring-0"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
      </div>

      {/* Actions */}
      <Link to="/notifications">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1 top-1 flex h-2 w-2 items-center justify-center rounded-full bg-primary" />
        </Button>
      </Link>

      <Link to="/profile">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary font-semibold text-xs hover:bg-primary/30 transition-colors cursor-pointer">
          {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
        </div>
      </Link>
    </header>
  )
}
