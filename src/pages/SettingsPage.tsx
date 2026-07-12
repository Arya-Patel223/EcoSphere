import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Settings, Building2, Bell, Sliders, Save, CheckCircle, Palette, RotateCcw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function SettingsPage() {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(false)

  const { data: _org, isLoading } = useQuery({
    queryKey: ['organization'],
    queryFn: async () => {
      const { data } = await supabase.from('organizations')
        .select('*').eq('id', '00000000-0000-0000-0000-000000000001').single()
      return data
    },
  })

  const [orgForm, setOrgForm] = useState({ name: 'Nexora Global Inc.' })
  const [weights, setWeights] = useState({ env: '40', soc: '30', gov: '30' })
  const [settings, setSettings] = useState({
    auto_emission: true, evidence_required: true, badge_auto_award: true,
  })

  const { data: notifSettings } = useQuery({
    queryKey: ['notif-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('notification_settings')
        .select('*').eq('organization_id', '00000000-0000-0000-0000-000000000001')
      return data || []
    },
  })

  const orgMutation = useMutation({
    mutationFn: async () => {
      const total = parseInt(weights.env) + parseInt(weights.soc) + parseInt(weights.gov)
      if (total !== 100) throw new Error('ESG weights must sum to 100%')
      const { error } = await supabase.from('organizations').update({
        name: orgForm.name,
        esg_weight_environmental: parseInt(weights.env),
        esg_weight_social: parseInt(weights.soc),
        esg_weight_governance: parseInt(weights.gov),
        auto_emission_calculation: settings.auto_emission,
        evidence_required: settings.evidence_required,
        badge_auto_award: settings.badge_auto_award,
      } as any).eq('id', '00000000-0000-0000-0000-000000000001')
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] })
      setSaved(true)
      toast.success('Settings saved successfully')
      setTimeout(() => setSaved(false), 3000)
    },
    onError: (e: any) => toast.error(e.message),
  })

  const toggleNotification = async (id: string, field: string, value: boolean) => {
    await supabase.from('notification_settings').update({ [field]: value } as any).eq('id', id)
    queryClient.invalidateQueries({ queryKey: ['notif-settings'] })
    toast.success('Notification setting updated')
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    )
  }

  const totalWeight = parseInt(weights.env) + parseInt(weights.soc) + parseInt(weights.gov)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Configure organization settings, ESG weights, and notification preferences"
      />

      <Tabs defaultValue="organization">
        <TabsList>
          <TabsTrigger value="organization">
            <Building2 className="h-4 w-4 mr-2" /> Organization
          </TabsTrigger>
          <TabsTrigger value="esg-weights">
            <Sliders className="h-4 w-4 mr-2" /> ESG Weights
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="automation">
            <Settings className="h-4 w-4 mr-2" /> Automation
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="h-4 w-4 mr-2" /> Appearance
          </TabsTrigger>
        </TabsList>

        {/* Organization Settings */}
        <TabsContent value="organization">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6"
          >
            <div>
              <h3 className="text-base font-semibold">Organization Details</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Basic information about your organization</p>
            </div>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label>Organization Name</Label>
                <Input value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Organization ID</Label>
                <Input value="nexora-global-001" disabled className="font-mono text-sm bg-muted/50" />
                <p className="text-xs text-muted-foreground">This cannot be changed</p>
              </div>
              <div className="space-y-2">
                <Label>Reporting Period</Label>
                <Input value="January 1 – December 31 (Calendar Year)" disabled className="bg-muted/50" />
              </div>
            </div>
            <Button onClick={() => orgMutation.mutate()} disabled={orgMutation.isPending}>
              {orgMutation.isPending ? 'Saving...' : saved ? (
                <><CheckCircle className="h-4 w-4 mr-2" /> Saved!</>
              ) : (
                <><Save className="h-4 w-4 mr-2" /> Save Changes</>
              )}
            </Button>
          </motion.div>
        </TabsContent>

        {/* ESG Weights */}
        <TabsContent value="esg-weights">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6"
          >
            <div>
              <h3 className="text-base font-semibold">ESG Score Weights</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Configure how each pillar contributes to the overall ESG score. Weights must sum to 100%.
              </p>
            </div>
            <div className="max-w-md space-y-4">
              {[
                { key: 'env', label: 'Environmental Weight (%)', color: 'text-primary' },
                { key: 'soc', label: 'Social Weight (%)', color: 'text-blue-500' },
                { key: 'gov', label: 'Governance Weight (%)', color: 'text-warning-foreground' },
              ].map(({ key, label, color }) => (
                <div key={key} className="space-y-2">
                  <Label className={color}>{label}</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number" min="0" max="100"
                      value={weights[key as keyof typeof weights]}
                      onChange={(e) => setWeights({ ...weights, [key]: e.target.value })}
                      className="w-24"
                    />
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className={cn('h-2 rounded-full transition-all', key === 'env' ? 'bg-primary' : key === 'soc' ? 'bg-blue-500' : 'bg-warning')}
                        style={{ width: `${Math.min(100, parseInt(weights[key as keyof typeof weights]) || 0)}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-10 text-right">{weights[key as keyof typeof weights]}%</span>
                  </div>
                </div>
              ))}
              <div className={cn(
                'flex items-center justify-between rounded-lg border p-3 text-sm font-medium',
                totalWeight === 100
                  ? 'border-success/30 bg-success/5 text-success'
                  : 'border-destructive/30 bg-destructive/5 text-destructive'
              )}>
                <span>Total Weight</span>
                <span>{totalWeight}%{totalWeight === 100 ? ' ✓' : ' (must be 100%)'}</span>
              </div>
            </div>
            <Button onClick={() => orgMutation.mutate()} disabled={totalWeight !== 100 || orgMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {orgMutation.isPending ? 'Saving...' : 'Save Weights'}
            </Button>
          </motion.div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card overflow-hidden shadow-sm"
          >
            <div className="px-6 py-4 border-b border-border bg-muted/20">
              <h3 className="text-sm font-semibold">Notification Settings</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Control which events trigger in-app and email notifications</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/10">
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Event Type</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">In-App</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(notifSettings || []).map((ns: any) => (
                    <tr key={ns.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium capitalize">{ns.event_type.replace(/_/g, ' ')}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Switch
                          checked={ns.in_app_enabled}
                          onCheckedChange={(v) => toggleNotification(ns.id, 'in_app_enabled', v)}
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Switch
                          checked={ns.email_enabled}
                          onCheckedChange={(v) => toggleNotification(ns.id, 'email_enabled', v)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </TabsContent>

        {/* Automation */}
        <TabsContent value="automation">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6"
          >
            <div>
              <h3 className="text-base font-semibold">Automation & Rules</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Configure automated processes and business rules</p>
            </div>
            <div className="space-y-5 max-w-lg">
              {[
                {
                  key: 'auto_emission', label: 'Auto Emission Calculation',
                  desc: 'Automatically calculate CO₂e from transactions using linked emission factors'
                },
                {
                  key: 'evidence_required', label: 'Evidence Required',
                  desc: 'Require proof upload for challenge and CSR activity participation approvals'
                },
                {
                  key: 'badge_auto_award', label: 'Auto Badge Award',
                  desc: 'Automatically award badges when employees meet unlock criteria'
                },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-start justify-between gap-4 rounded-xl border border-border p-4">
                  <div>
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch
                    checked={settings[key as keyof typeof settings]}
                    onCheckedChange={(v) => setSettings({ ...settings, [key]: v })}
                  />
                </div>
              ))}
            </div>
            <Button onClick={() => orgMutation.mutate()} disabled={orgMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {orgMutation.isPending ? 'Saving...' : 'Save Automation Settings'}
            </Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="appearance">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Palette className="h-4 w-4" /> Theme Customization
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Customize the module accent colors used across the platform.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ColorCustomizer label="Environmental (Sage)" token="--eco" defaultColor="oklch(0.72 0.09 135)" />
              <ColorCustomizer label="Social (Lavender)" token="--social" defaultColor="oklch(0.60 0.20 290)" />
              <ColorCustomizer label="Governance (Terracotta)" token="--gov" defaultColor="oklch(0.65 0.14 45)" />
              <ColorCustomizer label="Alert (Crimson Coral)" token="--alert" defaultColor="oklch(0.58 0.22 15)" />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button variant="outline" onClick={() => {
                localStorage.removeItem('ecosphere-custom-colors')
                applyCustomColors()
                toast.success('Colors reset to defaults')
              }}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset to defaults
              </Button>
              <p className="text-xs text-muted-foreground">Changes apply instantly and persist locally</p>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function applyCustomColors() {
  const stored = localStorage.getItem('ecosphere-custom-colors')
  const custom = stored ? JSON.parse(stored) : {}
  for (const [token, color] of Object.entries(custom)) {
    document.documentElement.style.setProperty(token, color as string)
  }
  for (const token of ['--eco', '--social', '--gov', '--alert']) {
    if (!custom[token]) {
      document.documentElement.style.removeProperty(token)
    }
  }
}

function ColorCustomizer({ label, token, defaultColor }: { label: string; token: string; defaultColor: string }) {
  const [color, setColor] = useState(() => {
    const stored = localStorage.getItem('ecosphere-custom-colors')
    if (stored) {
      const custom = JSON.parse(stored)
      return custom[token] || defaultColor
    }
    return defaultColor
  })

  useEffect(() => {
    const stored = localStorage.getItem('ecosphere-custom-colors')
    const custom = stored ? JSON.parse(stored) : {}
    custom[token] = color
    localStorage.setItem('ecosphere-custom-colors', JSON.stringify(custom))
    document.documentElement.style.setProperty(token, color)
  }, [color, token])

  const hexToOkLch = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    const l = (max + min) / 2
    let h = 0, s = 0
    if (max !== min) {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break
        case g: h = (b - r) / d + 2; break
        case b: h = (r - g) / d + 4; break
      }
      h /= 6
    }
    return `oklch(${l.toFixed(3)} ${s.toFixed(3)} ${(h * 360).toFixed(1)})`
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={(() => {
            const match = color.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)/)
            if (match) {
              const [, l, s, h] = match
              const hue = parseFloat(h)
              const sat = parseFloat(s)
              const light = parseFloat(l)
              const c = sat * 0.4
              const x = c * Math.cos((hue * Math.PI) / 180)
              const y = c * Math.sin((hue * Math.PI) / 180)
              const r = light + x * 1.4627 + y * 0.1842
              const g = light + x * (-0.5139) + y * (-0.3285)
              const b = light + x * (-0.3285) + y * (-1.1842)
              const toRgb = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255)
              return `#${toRgb(r).toString(16).padStart(2, '0')}${toRgb(g).toString(16).padStart(2, '0')}${toRgb(b).toString(16).padStart(2, '0')}`
            }
            return '#7BAE7A'
          })()}
          onChange={(e) => setColor(hexToOkLch(e.target.value))}
          className="h-10 w-14 rounded-lg border border-border cursor-pointer"
        />
        <div className="flex-1">
          <p className="text-xs font-mono text-muted-foreground">{color}</p>
          <div className="h-2 w-full rounded-full mt-1" style={{ background: color }} />
        </div>
      </div>
    </div>
  )
}

applyCustomColors()
