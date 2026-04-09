import { useState, useEffect, type FormEvent } from 'react'
import type { Trade } from '@/lib/mockData'
import { STRATEGIES, ASSET_TYPES, COMMON_ASSETS } from '@/lib/mockData'
import { X, Plus } from 'lucide-react'

interface TradeModalProps {
  trade?: Trade | null
  onSave: (trade: Omit<Trade, 'id'>) => void
  onClose: () => void
}

const EMPTY: Omit<Trade, 'id'> = {
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  asset: 'EUR/USD',
  assetType: 'Forex',
  direction: 'Buy',
  entryPrice: 0,
  exitPrice: 0,
  stopLoss: 0,
  takeProfit: 0,
  lotSize: 0.1,
  riskPercent: 1,
  pnl: 0,
  strategy: 'Trend Follow',
  notes: '',
  tags: [],
  status: 'Win',
}

export function TradeModal({ trade, onSave, onClose }: TradeModalProps) {
  const [form, setForm] = useState<Omit<Trade, 'id'>>(trade ? { ...trade } : { ...EMPTY })
  const [tagInput, setTagInput] = useState('')

  // Auto-calculate PnL when prices change
  useEffect(() => {
    if (form.entryPrice && form.exitPrice && form.lotSize) {
      const pipValue = form.assetType === 'Crypto' ? 1 : form.assetType === 'Stocks' ? 1 : 10000
      const priceDiff = form.direction === 'Buy'
        ? form.exitPrice - form.entryPrice
        : form.entryPrice - form.exitPrice
      const pnl = parseFloat((priceDiff * form.lotSize * pipValue).toFixed(2))
      const status: Trade['status'] = pnl > 0 ? 'Win' : pnl < 0 ? 'Loss' : 'Breakeven'
      setForm(f => ({ ...f, pnl, status }))
    }
  }, [form.entryPrice, form.exitPrice, form.lotSize, form.direction, form.assetType])

  const set = (key: keyof typeof form, val: unknown) =>
    setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave(form)
  }

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !form.tags.includes(t)) {
      set('tags', [...form.tags, t])
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => set('tags', form.tags.filter(t => t !== tag))

  const assets = COMMON_ASSETS[form.assetType]

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.07]">
          <h2 className="text-lg font-bold text-white">{trade ? 'Edit Trade' : 'Add New Trade'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors">
            <X size={18} className="text-white/60" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Row 1: Date, Time, Asset Type */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Date</label>
              <input type="date" className="input-glass" value={form.date}
                onChange={e => set('date', e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Time</label>
              <input type="time" className="input-glass" value={form.time}
                onChange={e => set('time', e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Asset Type</label>
              <select className="input-glass" value={form.assetType}
                onChange={e => {
                  const t = e.target.value as Trade['assetType']
                  set('assetType', t)
                  set('asset', COMMON_ASSETS[t][0])
                }}>
                {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Row 2: Asset, Direction */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Asset / Symbol</label>
              <select className="input-glass" value={form.asset}
                onChange={e => set('asset', e.target.value)}>
                {assets.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Direction</label>
              <div className="flex gap-2">
                {(['Buy', 'Sell'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => set('direction', d)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      form.direction === d
                        ? d === 'Buy'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-white/[0.05] text-white/50 border border-white/[0.08] hover:bg-white/[0.09]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Prices */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Entry Price', key: 'entryPrice' },
              { label: 'Exit Price', key: 'exitPrice' },
              { label: 'Stop Loss', key: 'stopLoss' },
              { label: 'Take Profit', key: 'takeProfit' },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">{label}</label>
                <input type="number" step="any" className="input-glass"
                  value={(form as Record<string, unknown>)[key] as number || ''}
                  onChange={e => set(key as keyof typeof form, parseFloat(e.target.value) || 0)}
                  required />
              </div>
            ))}
          </div>

          {/* Row 4: Lot Size, Risk %, PnL */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Lot Size</label>
              <input type="number" step="0.01" min="0.01" className="input-glass"
                value={form.lotSize || ''}
                onChange={e => set('lotSize', parseFloat(e.target.value) || 0)} required />
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">Risk %</label>
              <input type="number" step="0.1" min="0" max="100" className="input-glass"
                value={form.riskPercent || ''}
                onChange={e => set('riskPercent', parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-1.5 font-medium">P&L (auto)</label>
              <input type="number" step="any" className="input-glass"
                value={form.pnl || ''}
                onChange={e => set('pnl', parseFloat(e.target.value) || 0)}
                style={{ color: form.pnl >= 0 ? '#10B981' : '#EF4444' }} />
            </div>
          </div>

          {/* Row 5: Strategy */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5 font-medium">Strategy</label>
            <select className="input-glass" value={form.strategy}
              onChange={e => set('strategy', e.target.value)}>
              {STRATEGIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5 font-medium">Tags</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.tags.map(tag => (
                <span key={tag} className="tag flex items-center gap-1">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)}>
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input className="input-glass" placeholder="Add tag..." value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} />
              <button type="button" onClick={addTag} className="btn-secondary btn-sm px-3">
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5 font-medium">Notes</label>
            <textarea className="input-glass" rows={3} placeholder="Trade reasoning, observations..."
              value={form.notes}
              onChange={e => set('notes', e.target.value)} />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">
              {trade ? 'Update Trade' : 'Save Trade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
