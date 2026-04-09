import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useMemo } from 'react'
import { useApp } from '@/contexts/AppContext'
import { AppLayout } from '@/components/AppLayout'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Title, Tooltip, Legend, Filler, RadialLinearScale, ArcElement,
} from 'chart.js'
import { Line, Bar, Radar } from 'react-chartjs-2'
import type { Trade } from '@/lib/mockData'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, RadialLinearScale, ArcElement, Title, Tooltip, Legend, Filler)

export const Route = createFileRoute('/analytics')({
  component: AnalyticsPage,
})

function groupByHour(trades: Trade[]) {
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, wins: 0, total: 0 }))
  trades.forEach(t => {
    const h = parseInt(t.time?.split(':')[0] ?? '0')
    hours[h].total++
    if (t.status === 'Win') hours[h].wins++
  })
  return hours
}

function buildDrawdown(trades: Trade[]) {
  let peak = 10000, equity = 10000, maxDD = 0
  const dd: number[] = []
  trades.slice().reverse().forEach(t => {
    equity += t.pnl
    if (equity > peak) peak = equity
    const drawdown = ((peak - equity) / peak) * 100
    if (drawdown > maxDD) maxDD = drawdown
    dd.push(-drawdown)
  })
  return { dd, maxDD }
}

const CHART_OPT = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.35)', font: { size: 11 } } },
    y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.35)', font: { size: 11 } } },
  },
}

function AnalyticsPage() {
  const { trades } = useApp()
  const [mounted, setMounted] = useState(false)
  const [period, setPeriod] = useState<'all' | '30d' | '90d'>('all')
  useEffect(() => setMounted(true), [])

  const filtered = useMemo(() => {
    if (period === 'all') return trades
    const days = period === '30d' ? 30 : 90
    const cutoff = new Date(Date.now() - days * 86400000).toISOString().split('T')[0]
    return trades.filter(t => t.date >= cutoff)
  }, [trades, period])

  const wins = filtered.filter(t => t.status === 'Win')
  const losses = filtered.filter(t => t.status === 'Loss')
  const totalPnl = filtered.reduce((s,t) => s+t.pnl, 0)
  const winRate = filtered.length ? wins.length / filtered.length * 100 : 0
  const avgWin = wins.length ? wins.reduce((s,t)=>s+t.pnl,0)/wins.length : 0
  const avgLoss = losses.length ? Math.abs(losses.reduce((s,t)=>s+t.pnl,0)/losses.length) : 0
  const bestTrade = filtered.reduce((a,b)=>a.pnl>b.pnl?a:b, filtered[0])
  const worstTrade = filtered.reduce((a,b)=>a.pnl<b.pnl?a:b, filtered[0])

  // Equity curve
  const equityCurve = (() => {
    let eq = 10000
    return filtered.slice().reverse().map(t => { eq += t.pnl; return eq })
  })()

  // Monthly PnL bar
  const monthlyMap: Record<string, number> = {}
  filtered.forEach(t => {
    const m = t.date.slice(0, 7)
    monthlyMap[m] = (monthlyMap[m] ?? 0) + t.pnl
  })
  const months = Object.keys(monthlyMap).sort()
  const monthLabels = months.map(m => {
    const [,mo] = m.split('-')
    return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(mo)-1]
  })

  // Strategy radar
  const stratMap: Record<string, { wins: number; total: number }> = {}
  filtered.forEach(t => {
    if (!stratMap[t.strategy]) stratMap[t.strategy] = { wins: 0, total: 0 }
    stratMap[t.strategy].total++
    if (t.status === 'Win') stratMap[t.strategy].wins++
  })
  const stratNames = Object.keys(stratMap).slice(0, 6)
  const stratWRs = stratNames.map(s => stratMap[s].total ? stratMap[s].wins / stratMap[s].total * 100 : 0)

  // Hours heatmap
  const hourStats = groupByHour(filtered)
  const { dd, maxDD } = buildDrawdown(filtered)

  // Asset type breakdown
  const assetMap: Record<string, number> = {}
  filtered.forEach(t => { assetMap[t.assetType] = (assetMap[t.assetType] ?? 0) + t.pnl })

  const METRICS = [
    { label: 'Total P&L', value: `${totalPnl>=0?'+':''}$${totalPnl.toFixed(2)}`, sub: `${filtered.length} trades`, color: totalPnl>=0?'text-emerald-400':'text-red-400' },
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, sub: `${wins.length}W / ${losses.length}L`, color: 'text-purple-400' },
    { label: 'Avg Win', value: `$${avgWin.toFixed(2)}`, sub: 'per winning trade', color: 'text-emerald-400' },
    { label: 'Avg Loss', value: `-$${avgLoss.toFixed(2)}`, sub: 'per losing trade', color: 'text-red-400' },
    { label: 'Risk/Reward', value: (avgLoss?avgWin/avgLoss:0).toFixed(2), sub: 'avg R:R ratio', color: 'text-blue-400' },
    { label: 'Max Drawdown', value: `${maxDD.toFixed(1)}%`, sub: 'largest equity drop', color: 'text-amber-400' },
    { label: 'Best Trade', value: bestTrade ? `+$${bestTrade.pnl.toFixed(2)}` : '$0', sub: bestTrade?.asset ?? '-', color: 'text-emerald-400' },
    { label: 'Worst Trade', value: worstTrade ? `$${worstTrade.pnl.toFixed(2)}` : '$0', sub: worstTrade?.asset ?? '-', color: 'text-red-400' },
  ]

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics</h1>
            <p className="text-white/40 text-sm mt-1">Deep performance insights</p>
          </div>
          <div className="flex gap-1 p-1 glass rounded-xl">
            {(['all','30d','90d'] as const).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  period === p ? 'gradient-primary text-white' : 'text-white/50 hover:text-white/80'
                }`}>
                {p === 'all' ? 'All Time' : p}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {METRICS.map(m => (
            <div key={m.label} className="glass-card p-4">
              <div className={`text-xl font-bold ${m.color}`}>{m.value}</div>
              <div className="text-xs font-medium text-white/60 mt-0.5">{m.label}</div>
              <div className="text-xs text-white/30 mt-0.5">{m.sub}</div>
            </div>
          ))}
        </div>

        {mounted && (
          <>
            {/* Equity + Drawdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Equity Curve</h3>
                <div style={{ height: 200 }}>
                  <Line
                    data={{
                      labels: equityCurve.map((_,i)=>`T${i+1}`),
                      datasets: [{
                        data: equityCurve,
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16,185,129,0.08)',
                        fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2,
                      }],
                    }}
                    options={CHART_OPT as any}
                  />
                </div>
              </div>
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Drawdown</h3>
                <div style={{ height: 200 }}>
                  <Line
                    data={{
                      labels: dd.map((_,i)=>`T${i+1}`),
                      datasets: [{
                        data: dd,
                        borderColor: '#EF4444',
                        backgroundColor: 'rgba(239,68,68,0.08)',
                        fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2,
                      }],
                    }}
                    options={CHART_OPT as any}
                  />
                </div>
              </div>
            </div>

            {/* Monthly PnL */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Monthly P&L Breakdown</h3>
              <div style={{ height: 200 }}>
                <Bar
                  data={{
                    labels: monthLabels,
                    datasets: [{
                      label: 'P&L',
                      data: months.map(m => monthlyMap[m]),
                      backgroundColor: months.map(m => monthlyMap[m] >= 0
                        ? 'rgba(16,185,129,0.7)' : 'rgba(239,68,68,0.7)'),
                      borderRadius: 6, borderSkipped: false,
                    }],
                  }}
                  options={CHART_OPT as any}
                />
              </div>
            </div>

            {/* Strategy radar + Trading hours */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Strategy Win Rate</h3>
                <div style={{ height: 240 }}>
                  <Radar
                    data={{
                      labels: stratNames,
                      datasets: [{
                        label: 'Win Rate %',
                        data: stratWRs,
                        borderColor: 'rgba(124,58,237,0.8)',
                        backgroundColor: 'rgba(124,58,237,0.12)',
                        pointBackgroundColor: '#7C3AED',
                        borderWidth: 2,
                      }],
                    }}
                    options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        r: {
                          min: 0, max: 100,
                          grid: { color: 'rgba(255,255,255,0.06)' },
                          ticks: { color: 'rgba(255,255,255,0.35)', font: { size: 10 }, backdropColor: 'transparent', stepSize: 25 },
                          pointLabels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 } },
                        },
                      },
                    } as any}
                  />
                </div>
              </div>

              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Trading Hours Heatmap</h3>
                <div className="grid grid-cols-6 gap-1.5">
                  {hourStats.map(h => {
                    const wr = h.total ? h.wins / h.total : 0
                    const intensity = h.total === 0 ? 0 : 0.15 + wr * 0.7
                    const color = h.total === 0
                      ? 'rgba(255,255,255,0.04)'
                      : wr >= 0.5
                        ? `rgba(16,185,129,${intensity})`
                        : `rgba(239,68,68,${intensity})`
                    return (
                      <div key={h.hour}
                        className="rounded-lg flex flex-col items-center justify-center py-2 cursor-default transition-transform hover:scale-110"
                        style={{ background: color }}
                        title={`${h.hour}:00 — ${h.total} trades, ${h.total ? Math.round(wr*100) : 0}% WR`}
                      >
                        <div className="text-[10px] font-bold text-white/70">{h.hour}</div>
                        {h.total > 0 && <div className="text-[9px] text-white/40">{h.total}t</div>}
                      </div>
                    )
                  })}
                </div>
                <div className="flex gap-4 mt-3">
                  <span className="flex items-center gap-1.5 text-xs text-white/40">
                    <span className="w-3 h-3 rounded" style={{background:'rgba(16,185,129,0.6)'}} />Win hours
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-white/40">
                    <span className="w-3 h-3 rounded" style={{background:'rgba(239,68,68,0.6)'}} />Loss hours
                  </span>
                </div>
              </div>
            </div>

            {/* Asset performance */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Asset Type Performance</h3>
              <div className="space-y-3">
                {Object.entries(assetMap).map(([asset, pnl]) => {
                  const assetTrades = filtered.filter(t => t.assetType === asset)
                  const wr = assetTrades.length ? assetTrades.filter(t=>t.status==='Win').length/assetTrades.length*100 : 0
                  return (
                    <div key={asset} className="flex items-center gap-4">
                      <div className="w-16 text-sm font-medium text-white/70">{asset}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-white/40">{assetTrades.length} trades · {wr.toFixed(0)}% WR</span>
                          <span className={`text-sm font-bold ${pnl>=0?'text-emerald-400':'text-red-400'}`}>
                            {pnl>=0?'+':''}${pnl.toFixed(2)}
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{
                            width: `${wr}%`,
                            background: wr >= 50 ? 'linear-gradient(90deg,#059669,#10B981)' : 'linear-gradient(90deg,#DC2626,#EF4444)'
                          }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
