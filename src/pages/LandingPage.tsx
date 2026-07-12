import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Leaf, ArrowRight, BarChart3, Users, Shield, Trophy,
  Factory, Globe, CheckCircle, Star, TrendingUp, Building2,
  Zap, Award, ChevronDown, ChevronUp
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { EcoSphereLogo, EcoSphereMark } from '@/components/shared/EcoSphereLogo'

const features = [
  { icon: Factory, title: 'Carbon Tracking', desc: 'Monitor Scope 1, 2 & 3 emissions with automated calculations across all departments and emission sources.' },
  { icon: Users, title: 'Social Impact', desc: 'Manage CSR activities, employee participation, diversity metrics, and training programs at scale.' },
  { icon: Shield, title: 'Governance Compliance', desc: 'Track policy acknowledgements, audit schedules, compliance issues, and regulatory requirements.' },
  { icon: Trophy, title: 'Gamification', desc: 'Drive engagement with ESG challenges, XP points, badges, and a rewards marketplace.' },
  { icon: BarChart3, title: 'Advanced Analytics', desc: 'Visualize trends, generate reports, and export data in PDF, Excel, or CSV formats.' },
  { icon: Globe, title: 'Multi-department', desc: 'Manage ESG performance across all departments with role-based access and department rankings.' },
]

const stats = [
  { value: '2,400+', label: 'Organizations', icon: Building2 },
  { value: '1.2M', label: 'Employees Engaged', icon: Users },
  { value: '84K t', label: 'CO₂e Tracked', icon: Leaf },
  { value: '98%', label: 'Compliance Rate', icon: CheckCircle },
]

const testimonials = [
  { name: 'Sarah Chen', role: 'Chief Sustainability Officer, TechCorp', quote: 'EcoSphere transformed how we manage our ESG commitments. The visibility across departments is unprecedented.' },
  { name: 'Marcus Williams', role: 'VP Operations, NexaCo', quote: 'Carbon tracking used to take us weeks. With EcoSphere, it\'s real-time. Our Scope 3 accuracy improved by 40%.' },
  { name: 'Priya Sharma', role: 'ESG Director, GlobalMfg', quote: 'The gamification features drove a 3x increase in employee ESG participation within just 60 days.' },
]

const faqs = [
  { q: 'Does EcoSphere support GRI, SASB, and TCFD frameworks?', a: 'Yes. EcoSphere is designed to align with all major ESG reporting frameworks including GRI Standards, SASB Industry Standards, TCFD recommendations, and the UN SDGs.' },
  { q: 'How does carbon calculation work?', a: 'EcoSphere uses configurable emission factors per source type (fleet, electricity, travel, etc.). When you log a transaction, CO₂e is automatically calculated using the linked factor and quantity.' },
  { q: 'Can we integrate with our existing ERP or HR systems?', a: 'EcoSphere provides a REST API and webhook system for integration with SAP, Workday, Oracle, and other enterprise platforms.' },
  { q: 'What roles are supported?', a: 'EcoSphere supports three roles: Admin (full access), Department Manager (department-level management), and Employee (participation and personal ESG tracking).' },
  { q: 'Is data secure and compliant?', a: 'All data is encrypted at rest and in transit. EcoSphere is SOC 2 Type II compliant and supports GDPR data residency requirements.' },
]

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <EcoSphereLogo size={32} />
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#why" className="hover:text-foreground transition-colors">Why EcoSphere</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/pricing">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-28 px-6">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-primary/8 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-4 py-1.5 text-xs font-medium text-primary mb-6">
              <Zap className="h-3.5 w-3.5" />
              Trusted by 2,400+ organizations worldwide
            </div>
            <h1 className="text-4xl font-bold leading-tight text-foreground lg:text-6xl">
              The Enterprise ESG Platform
              <span className="block text-primary"> Built for Impact</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              EcoSphere unifies environmental tracking, social initiatives, and governance compliance into a single platform — with the analytics, gamification, and reporting tools your organization needs.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/pricing">
                <Button size="lg" className="text-base px-8">
                  Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="text-base px-8">
                  View Demo Dashboard
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-16 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-4 py-3">
              {['bg-destructive/60', 'bg-warning/60', 'bg-success/60'].map((c, i) => (
                <div key={i} className={cn('h-2.5 w-2.5 rounded-full', c)} />
              ))}
              <div className="ml-3 flex items-center gap-2 rounded bg-background/80 px-3 py-1 text-xs text-muted-foreground border border-border">
                <Leaf className="h-3 w-3 text-primary" />
                app.ecosphere.io/dashboard
              </div>
            </div>
            <div className="bg-background p-6">
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'ESG Score', value: '81.8', sub: '↑ +4.2 pts', color: 'text-primary' },
                  { label: 'CO₂e Reduced', value: '12.4t', sub: '↓ -12.4% YoY', color: 'text-success' },
                  { label: 'Participation', value: '87%', sub: '↑ +8% MoM', color: 'text-blue-500' },
                  { label: 'Compliance', value: '94%', sub: 'Excellent', color: 'text-warning-foreground' },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-border bg-card p-3">
                    <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                    <p className={cn('text-xl font-bold', s.color)}>{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.sub}</p>
                  </div>
                ))}
              </div>
              <div className="h-24 rounded-xl bg-muted/50 flex items-center justify-center">
                <div className="flex items-end gap-1 h-16">
                  {[60, 72, 68, 75, 80, 76, 82, 84, 78, 86, 84, 88].map((h, i) => (
                    <div key={i} className="w-4 rounded-sm bg-primary/60" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-muted/30 py-14 px-6">
        <div className="mx-auto max-w-5xl grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="flex justify-center mb-2">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Everything you need to manage ESG</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              A comprehensive suite of tools for environmental, social, and governance management — all in one place.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 mb-4">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-base font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why EcoSphere */}
      <section id="why" className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Why Fortune 500s choose EcoSphere</h2>
            <p className="mt-3 text-muted-foreground">Built by ESG experts for enterprise scale</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { icon: TrendingUp, title: 'Real-time ESG Scores', desc: 'Dynamic ESG scores calculated from actual operational data — not manual spreadsheets.' },
              { icon: Shield, title: 'Audit-ready Compliance', desc: 'Complete audit trails, policy acknowledgements, and compliance issue tracking built in.' },
              { icon: Users, title: 'Employee Engagement', desc: 'Gamification drives meaningful participation — not just awareness campaigns.' },
              { icon: Award, title: 'Investor-grade Reporting', desc: 'Export GRI, SASB, and TCFD aligned reports to satisfy investor and regulatory requirements.' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex gap-4"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Trusted by sustainability leaders</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{t.quote}"</p>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
                <button
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium hover:bg-muted/30 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  {openFaq === i
                    ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  }
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-muted-foreground border-t border-border pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex justify-center mb-6">
              <EcoSphereMark size={64} />
            </div>
            <h2 className="text-3xl font-bold">Ready to transform your ESG management?</h2>
            <p className="mt-4 text-muted-foreground">
              Join thousands of organizations using EcoSphere to measure, manage, and improve their ESG performance.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/pricing">
                <Button size="lg" className="text-base px-8">
                  Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="text-base px-8">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <EcoSphereLogo size={28} />
          <p className="text-xs text-muted-foreground">© 2024 EcoSphere. All rights reserved. Enterprise ESG Management Platform.</p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Support</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
