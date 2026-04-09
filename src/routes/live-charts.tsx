import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppLayout } from '@/components/AppLayout'
import { ChevronDown } from 'lucide-react'

export const Route = createFileRoute('/live-charts')({
  component: LiveChartsPage,
})

const SYMBOLS = [
  { label: 'EUR/USD', value: 'FX:EURUSD' },
  { label: 'GBP/USD', value: 'FX:GBPUSD' },
  { label: 'USD/JPY', value: 'FX:USDJPY' },
  { label: 'BTC/USD', value: 'BINANCE:BTCUSDT' },
  { label: 'ETH/USD', value: 'BINANCE:ETHUSDT' },
  { label: 'XAU/USD', value: 'TVC:GOLD' },
  { label: 'AAPL',    value: 'NASDAQ:AAPL' },
  { label: 'TSLA',    value: 'NASDAQ:TSLA' },
  { label: 'NVDA',    value: 'NASDAQ:NVDA' },
  { label: 'NAS100',  value: 'NASDAQ:NDX' },
  { label: 'SPX500',  value: 'SP:SPX' },
  { label: 'SOL/USD', value: 'BINANCE:SOLUSDT' },
]

const INTERVALS = [
  { label: '1m',  value: '1' },
  { label: '5m',  value: '5' },
  { label: '15m', value: '15' },
  { label: '1H',  value: '60' },
  { label: '4H',  value: '240' },
  { label: '1D',  value: 'D' },
  { label: '1W',  value: 'W' },
]

const THEMES = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' },
]

function LiveChartsPage() {
  const [symbol, setSymbol] = useState('FX:EURUSD')
  const [interval, setInterval] = useState('60')
  const [theme, setTheme] = useState('dark')
  const [symbolInput, setSymbolInput] = useState('')
  const [showSymbolPicker, setShowSymbolPicker] = useState(false)

  const currentSymbol = SYMBOLS.find(s => s.value === symbol)

  return (
    <AppLayout>
      <div className="space-y-4 stagger-children">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Charts</h1>
          <p className="text-white/40 text-sm mt-1">TradingView powered charts with full indicator suite</p>
        </div>

        {/* Controls */}
        <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
          {/* Symbol picker */}
          <div className="relative">
            <button
              onClick={() => setShowSymbolPicker(v => !v)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl glass hover:bg-white/[0.08] transition-colors text-sm font-medium"
            >
              <span className="gradient-text font-bold">{currentSymbol?.label ?? symbol}</span>
              <ChevronDown size={14} className="text-white/40" />
            </button>
            {showSymbolPicker && (
              <div className="absolute top-full left-0 mt-2 w-48 glass-strong rounded-2xl overflow-hidden shadow-2xl z-20 animate-fade-in-up"
                style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
                <div className="p-2">
                  <input
                    className="input-glass text-xs"
                    placeholder="Custom symbol..."
                    value={symbolInput}
                    onChange={e => setSymbolInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && symbolInput.trim()) {
                        setSymbol(symbolInput.trim().toUpperCase())
                        setShowSymbolPicker(false)
                        setSymbolInput('')
                      }
                    }}
                  />
                </div>
                <div className="max-h-52 overflow-y-auto">
                  {SYMBOLS.map(s => (
                    <button key={s.value} onClick={() => { setSymbol(s.value); setShowSymbolPicker(false) }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-white/[0.06] transition-colors text-left ${
                        s.value === symbol ? 'text-purple-400 font-semibold' : 'text-white/70'
                      }`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Intervals */}
          <div className="flex gap-1 p-1 glass rounded-xl">
            {INTERVALS.map(iv => (
              <button key={iv.value} onClick={() => setInterval(iv.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  interval === iv.value ? 'gradient-primary text-white' : 'text-white/50 hover:text-white/80'
                }`}>
                {iv.label}
              </button>
            ))}
          </div>

          {/* Theme toggle */}
          <div className="flex gap-1 p-1 glass rounded-xl">
            {THEMES.map(t => (
              <button key={t.value} onClick={() => setTheme(t.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  theme === t.value ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-2 ml-auto">
            <div className="live-dot" />
            <span className="text-xs text-emerald-400 font-medium">Live</span>
          </div>
        </div>

        {/* TradingView Chart */}
        <div className="glass-card overflow-hidden" style={{ height: 'calc(100vh - 280px)', minHeight: 480 }}>
          <iframe
            key={`${symbol}-${interval}-${theme}`}
            src={`https://www.tradingview.com/widgetembed/?frameElementId=tv_chart&symbol=${encodeURIComponent(symbol)}&interval=${interval}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=000000&studies=[]&theme=${theme}&style=1&timezone=exchange&withdateranges=1&showpopupbutton=1&utm_source=app&utm_medium=widget`}
            style={{ width: '100%', height: '100%', border: 'none', borderRadius: 16 }}
            allowFullScreen
            title="TradingView Chart"
          />
        </div>

        {/* Mini charts row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { sym: 'FX:EURUSD', label: 'EUR/USD' },
            { sym: 'BINANCE:BTCUSDT', label: 'BTC/USD' },
            { sym: 'TVC:GOLD', label: 'XAU/USD' },
          ].map(s => (
            <div key={s.sym} className="glass-card overflow-hidden cursor-pointer" onClick={() => setSymbol(s.sym)}>
              <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{s.label}</span>
                <span className="text-xs text-white/40">Click to load</span>
              </div>
              <iframe
                src={`https://www.tradingview.com/widgetembed/?frameElementId=mini_${s.sym}&symbol=${encodeURIComponent(s.sym)}&interval=60&hidesidetoolbar=1&hidetoptoolbar=1&symboledit=0&saveimage=0&theme=dark&style=1&timezone=exchange`}
                style={{ width: '100%', height: 180, border: 'none' }}
                title={`Mini chart ${s.label}`}
              />
            </div>
          ))}
        </div>
      </div>

      {showSymbolPicker && (
        <div className="fixed inset-0 z-10" onClick={() => setShowSymbolPicker(false)} />
      )}
    </AppLayout>
  )
}
