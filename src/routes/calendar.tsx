import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppLayout } from '@/components/AppLayout'
import { useApp } from '@/contexts/AppContext'
import type { Trade } from '@/lib/mockData'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export const Route = createFileRoute('/calendar')({
  component: CalendarPage,
})

function CalendarPage() {
  const { trades } = useApp()
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())
  const [selected, setSelected] = useState<string | null>(null)

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()
  const today = new Date().toISOString().split('T')[0]

  const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

  // Group trades by date
  const tradesByDate: Record<string, Trade[]> = {}
  trades.forEach(t => {
    if (!tradesByDate[t.date]) tradesByDate[t.date] = []
    tradesByDate[t.date].push(t)
  })

  const getDayClass = (dateStr: string) => {
    if (!tradesByDate[dateStr]) return ''
    const dayTrades = tradesByDate[dateStr]
    const pnl = dayTrades.reduce((s,t) => s+t.pnl, 0)
    if (pnl > 0) return 'win-day'
    if (pnl < 0) return 'loss-day'
    return 'has-trades'
  }

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y-1) }
    else setMonth(m => m-1)
  }

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y+1) }
    else setMonth(m => m+1)
  }

  const selectedTrades = selected ? (tradesByDate[selected] ?? []) : []
  const selectedPnl = selectedTrades.reduce((s,t) => s+t.pnl, 0)

  // Monthly stats
  const monthlyTrades = trades.filter(t => t.date.startsWith(`${year}-${String(month+1).padStart(2,'0')}`))
  const monthlyPnl = monthlyTrades.reduce((s,t) => s+t.pnl, 0)
  const monthlyWins = monthlyTrades.filter(t => t.status === 'Win').length
  const monthlyWR = monthlyTrades.length ? monthlyWins / monthlyTrades.length * 100 : 0

  // Build calendar days
  const days: { date: string | null; dayNum: number | null }[] = []
  for (let i = 0; i < firstDay; i++) {
    days.push({ date: null, dayNum: null })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    days.push({ date: dateStr, dayNum: d })
  }

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Trading Calendar</h1>
            <p className="text-white/40 text-sm mt-1">Visualize your daily trading activity</p>
          </div>
          <div className="text-right">
            <div className={`text-xl font-bold ${monthlyPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {monthlyPnl >= 0 ? '+' : ''}${monthlyPnl.toFixed(2)}
            </div>
            <div className="text-xs text-white/40">{monthlyTrades.length} trades · {monthlyWR.toFixed(0)}% WR</div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Calendar */}
          <div className="xl:col-span-2 glass-card p-5">
            {/* Month nav */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors">
                <ChevronLeft size={18} className="text-white/60" />
              </button>
              <h2 className="text-lg font-bold text-white">{MONTH_NAMES[month]} {year}</h2>
              <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors">
                <ChevronRight size={18} className="text-white/60" />
              </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {DAY_NAMES.map(d => (
                <div key={d} className="text-center text-xs font-semibold text-white/30 py-1">{d}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((day, i) => {
                if (!day.date) return <div key={`empty-${i}`} />
                const isToday = day.date === today
                const dayClass = getDayClass(day.date)
                const dayTrades = tradesByDate[day.date] ?? []
                const dayPnl = dayTrades.reduce((s,t) => s+t.pnl, 0)
                const isSelected = selected === day.date

                return (
                  <div
                    key={day.date}
                    onClick={() => setSelected(isSelected ? null : day.date)}
                    className={`cal-day ${dayClass} ${isToday ? 'today' : ''} ${isSelected ? 'ring-2 ring-purple-400' : ''}`}
                    style={{ padding: '4px 2px' }}
                  >
                    <div className="text-sm font-semibold">{day.dayNum}</div>
                    {dayTrades.length > 0 && (
                      <>
                        <div className={`text-[9px] font-bold mt-0.5 ${dayPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {dayPnl >= 0 ? '+' : ''}${Math.abs(dayPnl).toFixed(0)}
                        </div>
                        <div className="text-[8px] text-white/30">{dayTrades.length}t</div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Legend */}
            <div className="flex gap-4 mt-4 pt-4 border-t border-white/[0.06]">
              {[
                { cls: 'win-day', label: 'Profitable day' },
                { cls: 'loss-day', label: 'Loss day' },
                { cls: 'today', label: 'Today' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-2">
                  <div className={`cal-day ${l.cls} w-5 h-5 rounded-md text-[0px] flex-shrink-0`} style={{padding:0}} />
                  <span className="text-xs text-white/40">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {/* Selected day detail */}
            {selected && (
              <div className="glass-card overflow-hidden animate-fade-in-up">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                  <div>
                    <div className="text-sm font-semibold text-white">{selected}</div>
                    <div className="text-xs text-white/40">{selectedTrades.length} trades</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-base font-bold ${selectedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {selectedPnl >= 0 ? '+' : ''}${selectedPnl.toFixed(2)}
                    </span>
                    <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors">
                      <X size={14} className="text-white/40" />
                    </button>
                  </div>
                </div>
                {selectedTrades.length === 0 ? (
                  <div className="px-5 py-8 text-center text-white/30 text-sm">No trades on this day</div>
                ) : (
                  <div className="divide-y divide-white/[0.04]">
                    {selectedTrades.map(t => (
                      <div key={t.id} className="px-5 py-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-semibold text-white">{t.asset}</div>
                            <div className="text-xs text-white/40">{t.time} · {t.direction} · {t.strategy}</div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-bold ${t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                            </div>
                            <span className={t.status === 'Win' ? 'badge-win' : t.status === 'Loss' ? 'badge-loss' : 'badge-be'}>
                              {t.status}
                            </span>
                          </div>
                        </div>
                        {t.notes && <p className="text-xs text-white/35 mt-1.5 italic">{t.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Monthly summary */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Monthly Summary</h3>
              <div className="space-y-3">
                {[
                  { label: 'Total P&L', value: `${monthlyPnl>=0?'+':''}$${monthlyPnl.toFixed(2)}`, color: monthlyPnl>=0?'text-emerald-400':'text-red-400' },
                  { label: 'Total Trades', value: monthlyTrades.length.toString(), color: 'text-white' },
                  { label: 'Wins', value: monthlyWins.toString(), color: 'text-emerald-400' },
                  { label: 'Losses', value: (monthlyTrades.length-monthlyWins).toString(), color: 'text-red-400' },
                  { label: 'Win Rate', value: `${monthlyWR.toFixed(1)}%`, color: 'text-purple-400' },
                  { label: 'Trading Days', value: Object.keys(tradesByDate).filter(d=>d.startsWith(`${year}-${String(month+1).padStart(2,'0')}`)).length.toString(), color: 'text-blue-400' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between py-1 border-b border-white/[0.04]">
                    <span className="text-xs text-white/50">{s.label}</span>
                    <span className={`text-sm font-semibold ${s.color}`}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Best/worst days */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">This Month's Highlights</h3>
              {monthlyTrades.length === 0 ? (
                <p className="text-xs text-white/30">No trades this month</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(tradesByDate)
                    .filter(([d]) => d.startsWith(`${year}-${String(month+1).padStart(2,'0')}`))
                    .map(([date, dts]) => ({ date, pnl: dts.reduce((s,t)=>s+t.pnl,0), count: dts.length }))
                    .sort((a,b) => b.pnl - a.pnl)
                    .slice(0, 5)
                    .map(d => (
                      <div key={d.date} className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-medium text-white/70">{d.date}</div>
                          <div className="text-[10px] text-white/30">{d.count} trades</div>
                        </div>
                        <span className={`text-sm font-bold ${d.pnl>=0?'text-emerald-400':'text-red-400'}`}>
                          {d.pnl>=0?'+':''}${d.pnl.toFixed(2)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
