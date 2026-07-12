import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import { EcoSphereMark } from '@/components/shared/EcoSphereLogo'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

const DEMO_PASSWORD = 'Demo1234!'

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Invalid email or password. Please check your credentials and try again.'
  if (m.includes('email not confirmed')) return 'Please confirm your email address before signing in. Check your inbox for a confirmation link.'
  if (m.includes('user not found')) return 'No account found with this email. Please sign up first.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many login attempts. Please wait a moment and try again.'
  if (m.includes('network') || m.includes('fetch')) return 'Network error. Please check your connection and try again.'
  return message
}

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) {
      setError(friendlyAuthError(error.message || 'Invalid email or password'))
      setLoading(false)
    } else {
      navigate(from, { replace: true })
    }
  }

  const fillDemo = (role: 'admin' | 'manager' | 'employee') => {
    const demos = {
      admin: { email: 'admin@nexora.com' },
      manager: { email: 'manager@nexora.com' },
      employee: { email: 'employee@nexora.com' },
    }
    setEmail(demos[role].email)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-eco flex-col justify-between p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full border border-white/30" />
          <div className="absolute bottom-32 right-10 w-48 h-48 rounded-full border border-white/20" />
          <div className="absolute top-1/2 left-1/3 w-32 h-32 rounded-full border border-white/20" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <EcoSphereMark size={40} variant="light" />
            <span className="text-xl font-bold">EcoSphere</span>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-4xl font-bold leading-tight">
              Manage your ESG journey with precision
            </h1>
            <p className="mt-4 text-lg text-white/80 leading-relaxed">
              Track environmental impact, social initiatives, and governance compliance — all in one enterprise platform.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Carbon Tracked', value: '12.4K', unit: 'tonnes CO₂e' },
              { label: 'ESG Score', value: '84.2', unit: 'out of 100' },
              { label: 'Employees', value: '1,247', unit: 'engaged' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-white/70">{stat.unit}</div>
                <div className="mt-1 text-xs font-medium text-white/90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-sm text-white/60">
          © 2024 EcoSphere · Enterprise ESG Platform
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-2 justify-center mb-8">
            <EcoSphereMark size={36} />
            <span className="text-xl font-bold text-foreground">EcoSphere</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to your EcoSphere account to continue.
            </p>
          </div>

          {/* Demo quick-login */}
          <div className="mb-6 rounded-xl border border-border bg-muted/50 p-4">
            <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Demo Access</p>
            <p className="mb-3 text-xs text-muted-foreground">
              Click a role to auto-fill credentials, then press Sign in. Password for all demo accounts: <strong>{DEMO_PASSWORD}</strong>
            </p>
            <div className="flex gap-2">
              {(['admin', 'manager', 'employee'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => fillDemo(r)}
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium capitalize hover:border-primary hover:text-primary transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
