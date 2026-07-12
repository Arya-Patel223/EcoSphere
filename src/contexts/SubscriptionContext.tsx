import { createContext, useContext, useState, type ReactNode } from 'react'

export type PlanId = 'starter' | 'professional' | 'enterprise'
export type BillingCycle = 'monthly' | 'yearly'

interface PlanConfig {
  id: PlanId
  name: string
  monthlyPrice: number
  yearlyPrice: number
  description: string
  features: string[]
  cta: string
  popular?: boolean
}

export const PLANS: PlanConfig[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'Forever Free',
    features: [
      'Up to 20 Employees',
      'ESG Dashboard',
      'Carbon Tracking',
      'CSR Activities',
      'AI Copilot (Limited)',
      'Monthly Reports',
    ],
    cta: 'Start Free Trial',
  },
  {
    id: 'professional',
    name: 'Professional',
    monthlyPrice: 1999,
    yearlyPrice: 19999,
    description: 'For growing teams',
    features: [
      'Everything in Starter',
      'Unlimited Employees',
      'Advanced AI Copilot',
      'Compliance Module',
      'Predictive Analytics',
      'Custom Reports',
      'Priority Support',
    ],
    cta: 'Start 14-Day Trial',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'Contact Sales',
    features: [
      'Unlimited Everything',
      'Dedicated Support',
      'SSO',
      'API Access',
      'Custom Integrations',
      'Multi Organization',
      'Advanced Security',
    ],
    cta: 'Contact Sales',
  },
]

interface SubscriptionContextType {
  selectedPlan: PlanId
  billingCycle: BillingCycle
  selectedPlanConfig: PlanConfig | undefined
  setSelectedPlan: (plan: PlanId) => void
  setBillingCycle: (cycle: BillingCycle) => void
}

const SubscriptionContext = createContext<SubscriptionContextType | null>(null)

export function useSubscription() {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider')
  return ctx
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('starter')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')

  const selectedPlanConfig = PLANS.find(p => p.id === selectedPlan)

  return (
    <SubscriptionContext.Provider value={{
      selectedPlan,
      billingCycle,
      selectedPlanConfig,
      setSelectedPlan,
      setBillingCycle,
    }}>
      {children}
    </SubscriptionContext.Provider>
  )
}
