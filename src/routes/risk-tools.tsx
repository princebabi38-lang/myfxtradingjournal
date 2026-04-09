import { createFileRoute } from '@tanstack/react-router'
import { useState, useCallback } from 'react'
import { AppLayout } from '@/components/AppLayout'
import { useApp } from '@/contexts/AppContext'
import { Calculator, Percent, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react'

export const Route = createFileRoute('/risk-tools')({
  component: RiskToolsPage,
})

function RiskToolsPage() {
  const { trades, activeAccount } = useApp()
  const balance = activeAccount?.balance ?? 10000

  // Position Size Calculator
  const [psBalance, setPsBalance] = useState(balance.toString())
  const [psRisk, setPsRisk] = useState('1')
  const [psEntry, setPsEntry] = useState('')
  const [psSL, setPsSL] = useState('')
  const [psAssetType, setPsAssetType] = useState('Forex')
  const [psResult, setPsResult] = useState<{ lots: number; riskAmount: number; units: number } | null>(null)

  // Risk per trade
  const [rtBalance, setRtBalance] = useState(balance.toString())
  const [rtPercent, setRtPercent] = useState('1')
  const [rtRR, setRtRR] = useState('2')
  const [rtResult, setRtResult] = useState<{ riskAmount: number; rewardAmount: number; breakeven: number } | null>(null)

  // Daily loss limit
  const today = new Date().toISOString().split('T')[0]
  const todayTrades = trades.filter(t => t.date === today)
  const todayPnl = todayTrades.reduce((s,t) => s+t.pnl, 0)
  const [dailyLimit, setDailyLimit] = useState((balance * 0.03).toFixed(2))
  const dailyLimitNum = parseFloat(dailyLimit)
  const dailyUsed = todayPnl < 0 ? Math.abs(todayPnl) : 0
  const dailyPct = dailyLimitNum > 0 ? (dailyUsed / dailyLimitNum) * 100 : 0

  const calcPositionSize = useCallback(() => {
    const bal = parseFloat(psBalance)
    const risk = parseFloat(psRisk) / 100
    const entry = parseFloat(psEntry)
    const sl = parseFloat(psSL)
    if (!bal || !risk || !entry || !sl) return
    const riskAmount = bal * risk
    const slPips = Math.abs(entry - sl)
    if (slPips === 0) return
    let lots = 0, units = 0
    if (psAssetType === 'Forex') {
      const pipValue = 10 // $10 per pip per standard lot for most pairs
      lots = riskAmount / (slPips * 10000 * pipValue / 100000)
      lots = parseFloat(lots.toFixed(2))
      units = Math.round(lots * 100000)
    } else if (psAssetType === 'Crypto') {
      lots = riskAmount / (slPips * 1)
      lots = parseFloat(lots.toFixed(4))
      units = lots
    } else {
      units = Math.floor(riskAmount / slPips)
      lots = units
    }
    setPsResult({ lots, riskAmount, units })
  }, [psBalance, psRisk, psEntry, psSL, psAssetType])

  const calcRiskReward = useCallback(() => {
    const bal = parseFloat(rtBalance)
    const pct = parseFloat(rtPercent) / 100
    const rr = parseFloat(rtRR)
    if (!bal || !pct || !rr) return
    const riskAmount = bal * pct
    const rewardAmount = riskAmount * rr
    const breakeven = 1 / (1 + rr) * 100
    setRtResult({ riskAmount, rewardAmount, breakeven })
  }, [rtBalance, rtPercent, rtRR])

  // Compound calculator
  const [ccBalance, setCcBalance] = useState(balance.toString())
  const [ccMonthly, setCcMonthly] = useState('5')
  const [ccMonths, setCcMonths] = useState('12')
  const [ccWithdraw, setCcWithdraw] = useState('0')
  const [ccResult, setCcResult] = useState<Array<{ month: number; balance: number; profit: number }> | null>(null)

  const calcCompound = useCallback(() => {
    const bal = parseFloat(ccBalance)
    const monthly = parseFloat(ccMonthly) / 100
    const months = parseInt(ccMonths)
    const withdraw = parseFloat(ccWithdraw)
    if (!bal || !monthly || !months) return
    let current = bal
    const rows = []
    for (let m = 1; m <= months; m++) {
      const profit = current * monthly
      current += profit - withdraw
      rows.push({ month: m, balance: current, profit })
    }
    setCcResult(rows)
  }, [ccBalance, ccMonthly, ccMonths, ccWithdraw])

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        <div>
          <h1 className="text-2xl font-bold text-white">Risk Management Tools</h1>
          <p className="text-white/40 text-sm mt-1">Calculators and trackers to protect your capital</p>
        </div>

        {/* Daily Loss Tracker */}
        <div className="glass-card p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: dailyPct >= 80 ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)' }}>
                {dailyPct >= 80 ? <AlertTriangle size={18} className="text-red-400" /> : <CheckCircle2 size={18} className="text-emerald-400" />}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Daily Loss Limit Tracker</h3>
                <p className="text-xs text-white/40">Today: {today}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/40">Limit ($)</span>
              <input
                type="number"
                className="input-glass w-28 text-sm"
                value={dailyLimit}
                onChange={e => setDailyLimit(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-white/40 mb-1">Today's P&L</div>
              <div className={`text-lg font-bold ${todayPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {todayPnl >= 0 ? '+' : ''}${todayPnl.toFixed(2)}
              </div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-white/40 mb-1">Loss Used</div>
              <div className="text-lg font-bold text-red-400">${dailyUsed.toFixed(2)}</div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-white/40 mb-1">Remaining</div>
              <div className={`text-lg font-bold ${dailyLimitNum - dailyUsed > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ${Math.max(0, dailyLimitNum - dailyUsed).toFixed(2)}
              </div>
            </div>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(dailyPct, 100)}%`,
                background: dailyPct >= 80
                  ? 'linear-gradient(90deg, #DC2626, #EF4444)'
                  : dailyPct >= 50
                    ? 'linear-gradient(90deg, #D97706, #F59E0B)'
                    : 'linear-gradient(90deg, #059669, #10B981)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-white/30">{dailyPct.toFixed(0)}% of daily limit used</span>
            {dailyPct >= 80 && (
              <span className="text-xs text-red-400 font-semibold flex items-center gap-1">
                <AlertTriangle size={11} /> Approaching daily limit!
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Position Size Calculator */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Calculator size={18} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Position Size Calculator</h3>
                <p className="text-xs text-white/40">Find your ideal lot size</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Account Balance ($)</label>
                  <input type="number" className="input-glass" value={psBalance}
                    onChange={e => setPsBalance(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Risk (%)</label>
                  <input type="number" step="0.1" className="input-glass" value={psRisk}
                    onChange={e => setPsRisk(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">Asset Type</label>
                <select className="input-glass" value={psAssetType} onChange={e => setPsAssetType(e.target.value)}>
                  <option>Forex</option><option>Crypto</option><option>Stocks</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Entry Price</label>
                  <input type="number" step="any" className="input-glass" value={psEntry}
                    onChange={e => setPsEntry(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Stop Loss</label>
                  <input type="number" step="any" className="input-glass" value={psSL}
                    onChange={e => setPsSL(e.target.value)} />
                </div>
              </div>
              <button onClick={calcPositionSize} className="btn-primary w-full justify-center">
                Calculate Position Size
              </button>

              {psResult && (
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[
                    { label: 'Risk Amount', value: `$${psResult.riskAmount.toFixed(2)}`, color: 'text-amber-400' },
                    { label: psAssetType === 'Stocks' ? 'Shares' : 'Lot Size', value: psResult.lots.toString(), color: 'text-purple-400' },
                    { label: 'Units', value: psResult.units.toLocaleString(), color: 'text-blue-400' },
                  ].map(r => (
                    <div key={r.label} className="glass p-3 rounded-xl text-center">
                      <div className={`text-base font-bold ${r.color}`}>{r.value}</div>
                      <div className="text-[10px] text-white/40 mt-0.5">{r.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Risk/Reward Calculator */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl gradient-success flex items-center justify-center">
                <TrendingUp size={18} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Risk/Reward Calculator</h3>
                <p className="text-xs text-white/40">Assess your trade's RR ratio</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Account Balance ($)</label>
                  <input type="number" className="input-glass" value={rtBalance}
                    onChange={e => setRtBalance(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 font-medium">Risk per Trade (%)</label>
                  <input type="number" step="0.1" className="input-glass" value={rtPercent}
                    onChange={e => setRtPercent(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">Risk/Reward Ratio (e.g. 2 = 1:2)</label>
                <input type="number" step="0.1" className="input-glass" value={rtRR}
                  onChange={e => setRtRR(e.target.value)} />
              </div>
              <button onClick={calcRiskReward} className="btn-primary w-full justify-center">
                Calculate R:R
              </button>

              {rtResult && (
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[
                    { label: 'Risk Amount', value: `$${rtResult.riskAmount.toFixed(2)}`, color: 'text-red-400' },
                    { label: 'Reward Amount', value: `$${rtResult.rewardAmount.toFixed(2)}`, color: 'text-emerald-400' },
                    { label: 'Breakeven WR', value: `${rtResult.breakeven.toFixed(1)}%`, color: 'text-blue-400' },
                  ].map(r => (
                    <div key={r.label} className="glass p-3 rounded-xl text-center">
                      <div className={`text-base font-bold ${r.color}`}>{r.value}</div>
                      <div className="text-[10px] text-white/40 mt-0.5">{r.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compound Growth Calculator */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl gradient-warning flex items-center justify-center">
              <Percent size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Compound Growth Calculator</h3>
              <p className="text-xs text-white/40">Project your account growth with consistent returns</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {[
              { label: 'Starting Balance ($)', val: ccBalance, set: setCcBalance },
              { label: 'Monthly Return (%)', val: ccMonthly, set: setCcMonthly },
              { label: 'Months', val: ccMonths, set: setCcMonths },
              { label: 'Monthly Withdrawal ($)', val: ccWithdraw, set: setCcWithdraw },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">{f.label}</label>
                <input type="number" step="any" className="input-glass" value={f.val}
                  onChange={e => f.set(e.target.value)} />
              </div>
            ))}
          </div>
          <button onClick={calcCompound} className="btn-primary">Calculate Growth</button>

          {ccResult && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-white">Projection</span>
                <div className="flex gap-4">
                  <span className="text-xs text-white/40">
                    Final: <span className="text-emerald-400 font-bold">${ccResult[ccResult.length-1].balance.toLocaleString(undefined,{maximumFractionDigits:0})}</span>
                  </span>
                  <span className="text-xs text-white/40">
                    Total profit: <span className="text-emerald-400 font-bold">
                      ${(ccResult[ccResult.length-1].balance - parseFloat(ccBalance)).toLocaleString(undefined,{maximumFractionDigits:0})}
                    </span>
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="table-glass text-xs">
                  <thead>
                    <tr>
                      <th>Month</th><th>Balance</th><th>Monthly Profit</th><th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ccResult.slice(0, 24).map(r => (
                      <tr key={r.month}>
                        <td>Month {r.month}</td>
                        <td className="text-emerald-400 font-semibold">${r.balance.toLocaleString(undefined,{maximumFractionDigits:2})}</td>
                        <td className="text-white/70">+${r.profit.toFixed(2)}</td>
                        <td className="text-purple-400">+{((r.balance/parseFloat(ccBalance)-1)*100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Risk rules */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Risk Management Rules</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { rule: 'Never risk more than 1-2% per trade', good: true },
              { rule: 'Daily loss limit: 3-5% of account', good: true },
              { rule: 'Weekly drawdown limit: 8-10%', good: true },
              { rule: 'Minimum R:R ratio of 1:1.5', good: true },
              { rule: 'Max 5 open trades simultaneously', good: true },
              { rule: 'No revenge trading after 3 losses', good: true },
            ].map((r, i) => (
              <div key={i} className="flex items-start gap-3 p-3 glass rounded-xl">
                <CheckCircle2 size={15} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-white/70">{r.rule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
