import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { useApp } from '@/contexts/AppContext'
import { AppLayout } from '@/components/AppLayout'
import { TradeModal } from '@/components/TradeModal'
import type { Trade } from '@/lib/mockData'
import {
  Plus, Search, Edit2, Trash2, Download, X, ChevronUp, ChevronDown,
} from 'lucide-react'

export const Route = createFileRoute('/journal')({
  component: JournalPage,
})

type SortKey = keyof Trade
type SortDir = 'asc' | 'desc'

function JournalPage() {
  const { trades, addTrade, updateTrade, deleteTrade, addToast } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Trade | null>(null)
  const [search, setSearch] = useState('')
  const [filterAsset, setFilterAsset] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterStrategy, setFilterStrategy] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const PER_PAGE = 15

  const filtered = useMemo(() => {
    let t = [...trades]
    if (search) t = t.filter(x =>
      x.asset.toLowerCase().includes(search.toLowerCase()) ||
      x.strategy.toLowerCase().includes(search.toLowerCase()) ||
      x.notes.toLowerCase().includes(search.toLowerCase()) ||
      x.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
    )
    if (filterAsset) t = t.filter(x => x.assetType === filterAsset)
    if (filterStatus) t = t.filter(x => x.status === filterStatus)
    if (filterStrategy) t = t.filter(x => x.strategy === filterStrategy)
    t.sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      if (av === bv) return 0
      const cmp = av < bv ? -1 : 1
      return sortDir === 'asc' ? cmp : -cmp
    })
    return t
  }, [trades, search, filterAsset, filterStatus, filterStrategy, sortKey, sortDir])

  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const sort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : null

  const handleSave = (data: Omit<Trade, 'id'>) => {
    if (editing) {
      updateTrade(editing.id, data)
      addToast('Trade updated', 'success')
    } else {
      addTrade(data)
      addToast('Trade added', 'success')
    }
    setModalOpen(false)
    setEditing(null)
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this trade?')) {
      deleteTrade(id)
      addToast('Trade deleted', 'info')
    }
  }

  const exportCSV = () => {
    const cols = ['date','time','asset','assetType','direction','entryPrice','exitPrice','stopLoss','takeProfit','lotSize','riskPercent','pnl','strategy','status','notes']
    const rows = filtered.map(t => cols.map(c => JSON.stringify((t as any)[c] ?? '')).join(','))
    const csv = [cols.join(','), ...rows].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'trades.csv'
    a.click()
    addToast('Exported to CSV', 'success')
  }

  const strategies = [...new Set(trades.map(t => t.strategy))]

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Trade Journal</h1>
            <p className="text-white/40 text-sm mt-1">{filtered.length} of {trades.length} trades</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="btn-secondary btn-sm">
              <Download size={14} /> Export
            </button>
            <button onClick={() => { setEditing(null); setModalOpen(true) }} className="btn-primary btn-sm">
              <Plus size={14} /> Add Trade
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[160px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input-glass pl-9" placeholder="Search trades..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="input-glass w-auto min-w-[120px]" value={filterAsset}
            onChange={e => { setFilterAsset(e.target.value); setPage(1) }}>
            <option value="">All Types</option>
            <option>Forex</option><option>Crypto</option><option>Stocks</option>
          </select>
          <select className="input-glass w-auto min-w-[110px]" value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1) }}>
            <option value="">All Results</option>
            <option>Win</option><option>Loss</option><option>Breakeven</option>
          </select>
          <select className="input-glass w-auto min-w-[140px]" value={filterStrategy}
            onChange={e => { setFilterStrategy(e.target.value); setPage(1) }}>
            <option value="">All Strategies</option>
            {strategies.map(s => <option key={s}>{s}</option>)}
          </select>
          {(search || filterAsset || filterStatus || filterStrategy) && (
            <button className="btn-secondary btn-sm" onClick={() => {
              setSearch(''); setFilterAsset(''); setFilterStatus(''); setFilterStrategy(''); setPage(1)
            }}>
              <X size={13} /> Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-glass">
              <thead>
                <tr>
                  {[
                    { k: 'date', l: 'Date' },
                    { k: 'asset', l: 'Asset' },
                    { k: 'direction', l: 'Dir' },
                    { k: 'entryPrice', l: 'Entry' },
                    { k: 'exitPrice', l: 'Exit' },
                    { k: 'lotSize', l: 'Lots' },
                    { k: 'riskPercent', l: 'Risk%' },
                    { k: 'pnl', l: 'P&L' },
                    { k: 'strategy', l: 'Strategy' },
                    { k: 'status', l: 'Result' },
                  ].map(({ k, l }) => (
                    <th key={k} className="cursor-pointer select-none" onClick={() => sort(k as SortKey)}>
                      <div className="flex items-center gap-1">{l}<SortIcon k={k as SortKey} /></div>
                    </th>
                  ))}
                  <th>Tags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-12 text-white/30">No trades found</td>
                  </tr>
                )}
                {paged.map(t => (
                  <tr key={t.id}>
                    <td>
                      <div className="font-medium">{t.date}</div>
                      <div className="text-xs text-white/30">{t.time}</div>
                    </td>
                    <td>
                      <div className="font-semibold">{t.asset}</div>
                      <div className="text-xs text-white/30">{t.assetType}</div>
                    </td>
                    <td>
                      <span className={`text-xs font-bold ${t.direction === 'Buy' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {t.direction}
                      </span>
                    </td>
                    <td className="text-white/70">{t.entryPrice}</td>
                    <td className="text-white/70">{t.exitPrice}</td>
                    <td className="text-white/70">{t.lotSize}</td>
                    <td className="text-white/70">{t.riskPercent}%</td>
                    <td>
                      <span className={`font-bold ${t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                      </span>
                    </td>
                    <td>
                      <span className="tag text-xs">{t.strategy}</span>
                    </td>
                    <td>
                      <span className={t.status === 'Win' ? 'badge-win' : t.status === 'Loss' ? 'badge-loss' : 'badge-be'}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-[120px]">
                        {t.tags.slice(0,2).map(tag => (
                          <span key={tag} className="tag" style={{ fontSize: 10, padding: '1px 7px' }}>{tag}</span>
                        ))}
                        {t.tags.length > 2 && <span className="text-xs text-white/30">+{t.tags.length-2}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditing(t); setModalOpen(true) }}
                          className="p-1.5 rounded-lg hover:bg-white/[0.08] transition-colors">
                          <Edit2 size={13} className="text-white/50" />
                        </button>
                        <button onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors">
                          <Trash2 size={13} className="text-red-400/60" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.05]">
              <span className="text-xs text-white/30">
                {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                      p === page ? 'gradient-primary text-white' : 'text-white/40 hover:bg-white/[0.06]'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <TradeModal
          trade={editing}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditing(null) }}
        />
      )}
    </AppLayout>
  )
}
