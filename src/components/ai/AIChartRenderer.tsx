import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { AIChartData } from '@/lib/ai/AIService'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function AIChartRenderer({ chart }: { chart: AIChartData }) {
  const keys = chart.keys || Object.entries(chart.config).map(([k, v]) => ({ key: k, label: v.label, color: v.color }))
  return (
    <div className="my-3 rounded-xl border border-border bg-card/50 p-3">
      <p className="text-xs font-semibold text-foreground mb-2">{chart.title}</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          {chart.type === 'bar' ? (
            <BarChart data={chart.data} barGap={2} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '11px' }} />
              {keys.length > 1 && <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '10px' }} />}
              {keys.map((k, i) => (
                <Bar key={k.key} dataKey={k.key} name={k.label} fill={k.color || COLORS[i % COLORS.length]} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          ) : chart.type === 'line' ? (
            <LineChart data={chart.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '11px' }} />
              {keys.map((k, i) => (
                <Line key={k.key} type="monotone" dataKey={k.key} name={k.label} stroke={k.color || COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
              ))}
            </LineChart>
          ) : (
            <PieChart>
              <Pie data={chart.data} cx="50%" cy="50%" outerRadius={70} dataKey={keys[0].key} nameKey="name" label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {chart.data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '11px' }} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
