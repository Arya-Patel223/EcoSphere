import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, Leaf, Users, Shield, Calendar, BarChart3, Download } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatsCard } from '@/components/shared/StatsCard'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { PageSummary } from '@/components/ai/PageSummary'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

const carbonTrend = [
  { month: 'Jan', co2e: 15.8, target: 14.0 }, { month: 'Feb', co2e: 14.9, target: 14.0 },
  { month: 'Mar', co2e: 14.2, target: 13.5 }, { month: 'Apr', co2e: 13.6, target: 13.5 },
  { month: 'May', co2e: 13.1, target: 13.0 }, { month: 'Jun', co2e: 12.8, target: 13.0 },
  { month: 'Jul', co2e: 12.5, target: 12.5 }, { month: 'Aug', co2e: 12.1, target: 12.5 },
  { month: 'Sep', co2e: 12.0, target: 12.0 }, { month: 'Oct', co2e: 11.8, target: 12.0 },
  { month: 'Nov', co2e: 11.5, target: 11.5 }, { month: 'Dec', co2e: 11.2, target: 11.5 },
]

const esgTrend = [
  { q: 'Q1 2023', env: 65, soc: 70, gov: 72 }, { q: 'Q2 2023', env: 68, soc: 72, gov: 74 },
  { q: 'Q3 2023', env: 70, soc: 74, gov: 76 }, { q: 'Q4 2023', env: 72, soc: 76, gov: 78 },
  { q: 'Q1 2024', env: 73, soc: 78, gov: 80 }, { q: 'Q2 2024', env: 75, soc: 79, gov: 82 },
  { q: 'Q3 2024', env: 76, soc: 81, gov: 84 }, { q: 'Q4 2024', env: 78, soc: 82, gov: 85 },
]

const socialBreakdown = [
  { name: 'CSR Activities', value: 35 }, { name: 'Training', value: 25 },
  { name: 'D&I Initiatives', value: 20 }, { name: 'Volunteering', value: 20 },
]

export default function ReportsPage() {
  const [selectedYear, setSelectedYear] = useState('2024')

  const { data: deptScores } = useQuery({
    queryKey: ['dept-scores'],
    queryFn: async () => {
      const { data } = await supabase.from('department_scores')
        .select('*, departments(name, code)')
        .eq('organization_id', '00000000-0000-0000-0000-000000000001')
        .order('total_score', { ascending: false })
      return data || []
    },
  })

  const { data: transactions } = useQuery({
    queryKey: ['carbon-transactions'],
    queryFn: async () => {
      const { data } = await supabase.from('carbon_transactions')
        .select('*, departments(name)')
        .eq('organization_id', '00000000-0000-0000-0000-000000000001')
      return data || []
    },
  })

  const totalCO2 = ((transactions as any[] || []).reduce((s: number, t: any) => s + t.co2e_kg, 0)) / 1000
  const deptByEmission = (deptScores || []).map((d: any) => ({
    dept: d.departments?.code || d.departments?.name?.slice(0, 6),
    env: d.environmental_score,
    soc: d.social_score,
    gov: d.governance_score,
  }))

  const exportReport = (format: string) => {
    if (format === 'csv') {
      const rows = [
        ['Department', 'Environmental', 'Social', 'Governance', 'Total'],
        ...(deptScores || []).map((d: any) => [
          d.departments?.name, d.environmental_score, d.social_score, d.governance_score, d.total_score
        ])
      ]
      const csv = rows.map(r => r.join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = `esg_report_${selectedYear}.csv`; a.click()
    } else {
      alert(`Exporting ${format.toUpperCase()} report... (Integration required for PDF/Excel)`)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="ESG performance reports, analytics, and data exports"
        actions={
          <div className="flex gap-2">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-28">
                <Calendar className="h-4 w-4 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => exportReport('csv')}>
              <Download className="h-4 w-4 mr-2" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportReport('pdf')}>
              <Download className="h-4 w-4 mr-2" /> PDF
            </Button>
            <Button size="sm" onClick={() => exportReport('excel')}>
              <Download className="h-4 w-4 mr-2" /> Excel
            </Button>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Overall ESG Score" value="81.8" subtitle="/ 100 points"
          icon={BarChart3} iconColor="text-primary" trend={{ value: 4.2, label: 'vs last year' }} delay={0} />
        <StatsCard title="Carbon Reduction" value={`${totalCO2.toFixed(1)}t`} subtitle="tonnes CO₂e · YTD"
          icon={Leaf} iconColor="text-success" trend={{ value: -12.4, label: 'vs last year' }} delay={0.05} />
        <StatsCard title="Social Score" value="82/100" subtitle="Q4 2024"
          icon={Users} iconColor="text-blue-500" trend={{ value: 6.2, label: 'vs last year' }} delay={0.1} />
        <StatsCard title="Governance Score" value="85/100" subtitle="Q4 2024"
          icon={Shield} iconColor="text-warning-foreground" trend={{ value: 3.8, label: 'vs last year' }} delay={0.15} />
      </div>

      <Tabs defaultValue="esg-summary">
        <TabsList>
          <TabsTrigger value="esg-summary">ESG Summary</TabsTrigger>
          <TabsTrigger value="environmental">Environmental</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="governance">Governance</TabsTrigger>
          <TabsTrigger value="department">By Department</TabsTrigger>
        </TabsList>

        {/* ESG Summary */}
        <TabsContent value="esg-summary" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold">ESG Score Trend (Quarterly)</h3>
                <p className="text-xs text-muted-foreground">2023 – 2024 performance progression</p>
              </div>
              <span className="text-xs font-medium text-success flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> All pillars improving
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={esgTrend}>
                  <defs>
                    {['env', 'soc', 'gov'].map((k, i) => (
                      <linearGradient key={k} id={`grad_${k}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS[i]} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={COLORS[i]} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="q" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[60, 95]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="env" name="Environmental" stroke={COLORS[0]} strokeWidth={2} fill={`url(#grad_env)`} dot={false} />
                  <Area type="monotone" dataKey="soc" name="Social" stroke={COLORS[1]} strokeWidth={2} fill={`url(#grad_soc)`} dot={false} />
                  <Area type="monotone" dataKey="gov" name="Governance" stroke={COLORS[2]} strokeWidth={2} fill={`url(#grad_gov)`} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Score matrix */}
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-border bg-muted/20">
              <h3 className="text-sm font-semibold">Department Score Matrix</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/20">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Department</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Environmental</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Social</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Governance</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(deptScores || []).map((d: any) => (
                    <tr key={d.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{d.departments?.name}</td>
                      {[d.environmental_score, d.social_score, d.governance_score].map((score, i) => (
                        <td key={i} className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Progress value={score} className="h-1.5 w-20" />
                            <span className="text-sm font-semibold w-10">{score.toFixed(0)}</span>
                          </div>
                        </td>
                      ))}
                      <td className="px-4 py-3 text-center">
                        <span className={cn(
                          'text-sm font-bold',
                          d.total_score >= 85 ? 'text-success' :
                            d.total_score >= 70 ? 'text-warning-foreground' : 'text-destructive'
                        )}>
                          {d.total_score.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Environmental Report */}
        <TabsContent value="environmental" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">CO₂e Trend vs Target (tonnes)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={carbonTrend}>
                    <defs>
                      <linearGradient id="co2RepGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                    <Area type="monotone" dataKey="co2e" name="Actual" stroke="var(--chart-1)" strokeWidth={2} fill="url(#co2RepGrad)" dot={false} />
                    <Area type="monotone" dataKey="target" name="Target" stroke="var(--chart-3)" strokeWidth={2} strokeDasharray="4 4" fill="none" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Department Environmental Scores</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptByEmission} barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="dept" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Bar dataKey="env" name="Environmental" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total CO₂e Avoided', value: '284 tonnes', desc: 'vs 2023 baseline', positive: true },
              { label: 'Renewable Energy', value: '41%', desc: 'of total electricity', positive: true },
              { label: 'Waste Diverted', value: '68%', desc: 'from landfill', positive: true },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-2xl font-bold mt-1">{item.value}</p>
                <p className="text-xs text-success mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Social Report */}
        <TabsContent value="social" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Social Activity Breakdown</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={socialBreakdown} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}%`} labelLine={false}>
                      {socialBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Department Social Scores</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptByEmission} barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="dept" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Bar dataKey="soc" name="Social" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Governance Report */}
        <TabsContent value="governance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Governance Compliance Trend</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={esgTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="q" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Area type="monotone" dataKey="gov" name="Governance" stroke="var(--chart-3)" strokeWidth={2} fill="var(--chart-3)" fillOpacity={0.15} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4">Department Governance Scores</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptByEmission} barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="dept" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <Bar dataKey="gov" name="Governance" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Dept Report */}
        <TabsContent value="department">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-4">All Department Performance – {selectedYear}</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptByEmission} barGap={3} barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="dept" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)' }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="env" name="Environmental" fill="var(--chart-1)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="soc" name="Social" fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="gov" name="Governance" fill="var(--chart-3)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <PageSummary page="/reports" />
    </div>
  )
}
