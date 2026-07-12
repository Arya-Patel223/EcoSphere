import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Sparkles, ArrowRight, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EcoSphereLogo } from '@/components/shared/EcoSphereLogo'
import { useSubscription, PLANS, type PlanId } from '@/contexts/SubscriptionContext'
import { cn } from '@/lib/utils'

export default function PricingPage() {
  const navigate = useNavigate()
  const { selectedPlan, billingCycle, setSelectedPlan, setBillingCycle } = useSubscription()
  const [hoveredPlan, setHoveredPlan] = useState<PlanId | null>(null)

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlan(planId)
    if (planId === 'enterprise') {
      navigate('/signup?plan=enterprise')
    } else {
      navigate('/signup')
    }
  }

  const formatPrice = (plan: typeof PLANS[0]) => {
    if (plan.id === 'enterprise') return 'Contact Sales'
    if (plan.monthlyPrice === 0) return '₹0'
    return billingCycle === 'monthly'
      ? `₹${plan.monthlyPrice.toLocaleString('en-IN')}`
      : `₹${plan.yearlyPrice.toLocaleString('en-IN')}`
  }

  const getPeriod = (plan: typeof PLANS[0]) => {
    if (plan.id === 'enterprise') return ''
    if (plan.monthlyPrice === 0) return '/forever'
    return billingCycle === 'monthly' ? '/month' : '/year'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/30 to-background">
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <EcoSphereLogo size={28} />
          </button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Sign In</Button>
            <Button size="sm" onClick={() => navigate('/signup')}>Get Started</Button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Simple, transparent pricing
          </div>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Choose Your EcoSphere Plan</h1>
          <p className="mt-3 text-lg text-muted-foreground">Start your sustainability journey today.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-8 flex items-center justify-center gap-4"
        >
          <span className={cn('text-sm font-medium', billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground')}>
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className="relative h-7 w-14 rounded-full bg-muted transition-colors hover:bg-muted/80"
          >
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={cn(
                'absolute top-0.5 h-6 w-6 rounded-full shadow-sm',
                billingCycle === 'yearly' ? 'right-0.5 bg-primary' : 'left-0.5 bg-foreground'
              )}
            />
          </button>
          <div className="flex items-center gap-2">
            <span className={cn('text-sm font-medium', billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground')}>
              Yearly
            </span>
            <Badge className="bg-success/10 text-success border-success/20 text-[10px]">Save 20%</Badge>
          </div>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
              onMouseEnter={() => setHoveredPlan(plan.id)}
              onMouseLeave={() => setHoveredPlan(null)}
              className="relative"
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                  <Badge className="gap-1 bg-primary text-primary-foreground shadow-md">
                    <Star className="h-3 w-3 fill-current" />
                    Most Popular
                  </Badge>
                </div>
              )}
              <Card
                className={cn(
                  'relative h-full overflow-hidden border-border/40 transition-all duration-300',
                  plan.popular && 'border-primary/40 shadow-lg',
                  hoveredPlan === plan.id && !plan.popular && 'border-primary/20 shadow-md',
                  selectedPlan === plan.id && 'ring-2 ring-primary/40'
                )}
              >
                {plan.popular && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />
                )}
                <CardHeader className="pb-2">
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="mb-1 flex items-baseline gap-1">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={`${plan.id}-${billingCycle}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="text-4xl font-bold tracking-tight"
                      >
                        {formatPrice(plan)}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-sm text-muted-foreground">{getPeriod(plan)}</span>
                  </div>
                  {plan.id === 'professional' && billingCycle === 'yearly' && (
                    <p className="mb-4 text-xs text-success">≈ ₹1,667/month billed annually</p>
                  )}
                  {plan.id === 'professional' && billingCycle === 'monthly' && (
                    <p className="mb-4 text-xs text-muted-foreground">or ₹19,999/year — save 20%</p>
                  )}
                  {(plan.id === 'starter' || plan.id === 'enterprise') && <div className="mb-4" />}

                  <ul className="space-y-2.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <div className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-success/10">
                          <Check className="h-3 w-3 text-success" />
                        </div>
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={cn('mt-6 w-full', plan.popular ? '' : 'variant-outline')}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.cta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <p className="text-sm text-muted-foreground">
            All plans include secure data encryption, 99.9% uptime SLA, and compliance with GRI, SASB & TCFD frameworks.
          </p>
          <Button variant="link" onClick={() => navigate('/')} className="mt-2">
            Back to home
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
