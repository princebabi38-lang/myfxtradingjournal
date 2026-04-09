import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useApp } from '@/contexts/AppContext'
import { AppLayout } from '@/components/AppLayout'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  TrendingUp, TrendingDown, DollarSign, Target, Activity,
} from 'lucide-react'
import type { Trade } from '@/lib/mockData'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler)

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function calcStats(trades: Trade[]) {
  const wins = trades.filter(t => t.status === 'Win')
  const losses = trades.filter(t => t.status === 'Loss')
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0)
  const winRate = trades.length ? (wins.length / trades.length) * 100 : 0
  const avgWin = wins.length ? wins.reduce((s,t)=>s+t.pnl,0)/wins.length : 0
  const avgLoss = losses.length ? Math.abs(losses.reduce((s,t)=>s+t.pnl,0)/losses.length) : 0
  const rr = avgLoss ? avgWin / avgLoss : 0
  const streak = calcStreak(trades)
  return { totalPnl, winRate, rr, streak, wins: wins.length, losses: losses.length, total: trades.length }
}

function calcStreak(trades: Trade[]) {
  let streak = 0, cur = 0
  for (const t of trades) {
    if (t.status === 'Win') { cur = cur >= 0 ? cur + 1 : 1 }
    else if (t.status === 'Loss') { cur = cur <= 0 ? cur - 1 : -1 }
    if (Math.abs(cur) > Math.abs(streak)) streak = cur
  }
  return cur
}

function buildEquityCurve(trades: Trade[]) {
  let equity = 10000
  return trades.slice().reverse().map(t => {
    equity += t.pnl
    return equity
  })
}

export default function DashboardPage() {
  const { trades, activeAccount } = useApp()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const stats = calcStats(trades)
  const equityCurve = buildEquityCurve(trades)
  const recent = trades.slice(0, 5)

  // Monthly PnL
  const monthlyMap: Record<string, number> = {}
  trades.forEach(t => {
    const m = t.date.slice(0, 7)
    monthlyMap[m] = (monthlyMap[m] ?? 0) + t.pnl
  })
  const months = Object.keys(monthlyMap).sort().slice(-6)
  const monthlyPnl = months.map(m => monthlyMap[m])

  // Strategy breakdown
  const stratMap: Record<string, { wins: number; total: number; pnl: number }> = {}
  trades.forEach(t => {
    if (!stratMap[t.strategy]) stratMap[t.strategy] = { wins: 0, total: 0, pnl: 0 }
    stratMap[t.strategy].total++
    stratMap[t.strategy].pnl += t.pnl
    if (t.status === 'Win') stratMap[t.strategy].wins++
  })
  const strategies = Object.entries(stratMap).sort((a,b)=>b[1].total-a[1].total).slice(0, 5)

  const STAT_CARDS = [
    {
      label: 'Total P&L',
      value: `${stats.totalPnl >= 0 ? '+' : ''}$${stats.totalPnl.toFixed(2)}`,
      sub: `${stats.total} trades`,
      icon: DollarSign,
      color: stats.totalPnl >= 0 ? '#10B981' : '#EF4444',
      bg: stats.totalPnl >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
    },
    {
      label: 'Win Rate',
      value: `${stats.winRate.toFixed(1)}%`,
      sub: `${stats.wins}W / ${stats.losses}L`,
      icon: Target,
      color: '#A78BFA',
      bg: 'rgba(124,58,237,0.1)',
    },
    {
      label: 'Risk/Reward',
      value: `${stats.rr.toFixed(2)}`,
      sub: 'avg win / avg loss',
      icon: Activity,
      color: '#60A5FA',
      bg: 'rgba(59,130,246,0.1)',
    },
    {
      label: 'Current Streak',
      value: `${stats.streak >= 0 ? '+' : ''}${stats.streak}`,
      sub: stats.streak >= 0 ? 'Winning streak' : 'Losing streak',
      icon: stats.streak >= 0 ? TrendingUp : TrendingDown,
      color: stats.streak >= 0 ? '#10B981' : '#EF4444',
      bg: stats.streak >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
    },
  ]

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 11 } } },
    },
  }

  return (
    <AppLayout>
      <div className="space-y-6 stagger-children">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Your trading performance at a glance</p>
        </div>

        {/* Account info bar */}
        {activeAccount && (
          <div className="glass-card p-4 flex flex-wrap gap-6">
            {[
              { label: 'Balance', value: `$${activeAccount.balance.toLocaleString()}`, color: 'text-white' },
              { label: 'Equity', value: `$${activeAccount.equity.toLocaleString()}`, color: 'text-emerald-400' },
              { label: 'Margin Used', value: `$${activeAccount.margin.toLocaleString()}`, color: 'text-amber-400' },
              { label: 'Free Margin', value: `$${activeAccount.freeMargin.toLocaleString()}`, color: 'text-blue-400' },
              { label: 'Leverage', value: activeAccount.leverage, color: 'text-purple-400' },
            ].map(item => (
              <div key={item.label}>
                <div className="text-xs text-white/40">{item.label}</div>
                <div className={`text-base font-bold ${item.color}`}>{item.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map(card => (
            <div key={card.label} className="glass-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <card.icon size={18} style={{ color: card.color }} />
                </div>
              </div>
              <div className="text-xl font-bold" style={{ color: card.color }}>{card.value}</div>
              <div className="text-xs text-white/40 mt-0.5 font-medium">{card.label}</div>
              <div className="text-xs text-white/30 mt-0.5">{card.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        {mounted && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Equity curve */}
            <div className="glass-card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Equity Curve</h3>
                  <p className="text-xs text-white/40">Account growth over trades</p>
                </div>
              </div>
              <div style={{ height: 200 }}>
                <Line
                  data={{
                    labels: equityCurve.map((_, i) => `T${i + 1}`),
                    datasets: [{
                      data: equityCurve,
                      borderColor: '#10B981',
                      backgroundColor: 'rgba(16,185,129,0.08)',
                      fill: true,
                      tension: 0.4,
                      pointRadius: 0,
                      borderWidth: 2,
                    }],
                  }}
                  options={chartDefaults as any}
                />
              </div>
            </div>

            {/* Win/Loss doughnut */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Trade Outcomes</h3>
              <div style={{ height: 160 }} className="flex items-center justify-center">
                <Doughnut
                  data={{
                    labels: ['Wins', 'Losses', 'Breakeven'],
                    datasets: [{
                      data: [stats.wins, stats.losses, stats.total - stats.wins - stats.losses],
                      backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(239,68,68,0.8)', 'rgba(245,158,11,0.8)'],
                      borderWidth: 0,
                      hoverOffset: 4,
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: { legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.5)', font: { size: 11 }, padding: 12 } } },
                  } as any}
                />
              </div>
            </div>
          </div>
        )}

        {/* Monthly PnL */}
        {mounted && (
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Monthly P&L</h3>
            <div style={{ height: 180 }}>
              <Bar
                data={{
                  labels: months.map(m => {
                    const [, mo] = m.split('-')
                    return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(mo)-1]
                  }),
                  datasets: [{
                    data: monthlyPnl,
                    backgroundColor: monthlyPnl.map(v => v >= 0 ? 'rgba(16,185,129,0.7)' : 'rgba(239,68,68,0.7)'),
                    borderRadius: 6,
                    borderSkipped: false,
                  }],
                }}
                options={chartDefaults as any}
              />
            </div>
          </div>
        )}

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent trades */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white">Recent Trades</h3>
              <span className="text-xs text-white/40">{trades.length} total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="table-glass">
                <thead><tr>
                  <th>Asset</th><th>Dir</th><th>P&L</th><th>Result</th>
                </tr></thead>
                <tbody>
                  {recent.map(t => (
                    <tr key={t.id}>
                      <td>
                        <div className="font-medium">{t.asset}</div>
                        <div className="text-xs text-white/40">{t.date}</div>
                      </td>
                      <td>
                        <span className={`text-xs font-semibold ${t.direction === 'Buy' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {t.direction}
                        </span>
                      </td>
                      <td>
                        <span className={`font-semibold text-sm ${t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <span className={t.status === 'Win' ? 'badge-win' : t.status === 'Loss' ? 'badge-loss' : 'badge-be'}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Strategy breakdown */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white">Strategy Performance</h3>
            </div>
            <div className="p-5 space-y-4">
              {strategies.map(([name, data]) => {
                const wr = data.total ? (data.wins / data.total * 100) : 0
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-white/80">{name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-white/40">{data.total} trades</span>
                        <span className={`text-sm font-semibold ${data.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {data.pnl >= 0 ? '+' : ''}${data.pnl.toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill gradient-primary" style={{ width: `${wr}%` }} />
                    </div>
                    <div className="text-xs text-white/30 mt-1">{wr.toFixed(0)}% win rate</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
