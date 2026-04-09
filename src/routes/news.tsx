import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppLayout } from '@/components/AppLayout'
import { ExternalLink, Play, RefreshCw } from 'lucide-react'

export const Route = createFileRoute('/news')({
  component: NewsPage,
})

const VIDEOS = [
  { id: 'jTDMgNGbkA4', title: 'ICT Concepts Explained — Smart Money', channel: 'ICT Inner Circle Trader', duration: '1:12:30' },
  { id: 'dQw4w9WgXcQ', title: 'Forex Trading Basics for Beginners', channel: 'Trading 101', duration: '45:20' },
  { id: 'eynxyoKgpng', title: 'How to Read a Trading Chart', channel: 'Rayner Teo', duration: '32:15' },
  { id: 'Ox8XiczFKbI', title: 'Risk Management Masterclass', channel: 'Anton Kreil', duration: '58:44' },
  { id: 'aMYdEhRNv0Q', title: 'Crypto Trading Strategy 2026', channel: 'CryptoBanter', duration: '28:00' },
  { id: 'KVxdpPjHGqk', title: 'Swing Trading Stocks for Profit', channel: 'MarketTamer', duration: '41:05' },
]

const MOCK_NEWS = [
  { time: '14:32', title: 'Fed Minutes Signal Cautious Approach to Rate Cuts Amid Persistent Inflation', source: 'Reuters', tag: 'Central Banks', sentiment: 'neutral' },
  { time: '13:15', title: 'Bitcoin Surges Past $83K as Institutional Demand Accelerates', source: 'CoinDesk', tag: 'Crypto', sentiment: 'bullish' },
  { time: '12:40', title: 'EUR/USD Retreats From Monthly Highs as Dollar Strengthens on Jobs Data', source: 'ForexLive', tag: 'Forex', sentiment: 'bearish' },
  { time: '11:58', title: 'Apple Posts Record Q1 Earnings, Raises Dividend Guidance', source: 'Bloomberg', tag: 'Stocks', sentiment: 'bullish' },
  { time: '11:20', title: 'Gold Hits All-Time High as Geopolitical Tensions Escalate', source: 'Reuters', tag: 'Commodities', sentiment: 'bullish' },
  { time: '10:45', title: 'Oil Prices Fall on Surprise Inventory Build, OPEC Concerns', source: 'Reuters', tag: 'Commodities', sentiment: 'bearish' },
  { time: '10:05', title: 'Bank of England Holds Rates, Pound Jumps 0.5%', source: 'ForexLive', tag: 'Central Banks', sentiment: 'bullish' },
  { time: '09:30', title: 'US CPI Data Shows Inflation Cooling More Than Expected', source: 'Bloomberg', tag: 'Macro', sentiment: 'bullish' },
  { time: '08:55', title: 'NVIDIA Stock Up 4% Pre-Market After Earnings Beat', source: 'CNBC', tag: 'Stocks', sentiment: 'bullish' },
  { time: '08:20', title: 'China PMI Misses Expectations, AUD/USD Under Pressure', source: 'MarketWatch', tag: 'Macro', sentiment: 'bearish' },
  { time: '07:45', title: 'ECB Officials Signal Possible June Rate Cut Discussion', source: 'Reuters', tag: 'Central Banks', sentiment: 'bullish' },
  { time: '07:10', title: 'Asian Markets Mixed Amid Trade Tariff Uncertainty', source: 'Bloomberg', tag: 'Macro', sentiment: 'neutral' },
]

const TAG_COLORS: Record<string, string> = {
  'Central Banks': 'rgba(124,58,237,0.2)',
  'Crypto': 'rgba(16,185,129,0.2)',
  'Forex': 'rgba(59,130,246,0.2)',
  'Stocks': 'rgba(245,158,11,0.2)',
  'Commodities': 'rgba(239,68,68,0.2)',
  'Macro': 'rgba(156,163,175,0.2)',
}

const SENTIMENT_COLOR: Record<string, string> = {
  bullish: '#10B981',
  bearish: '#EF4444',
  neutral: '#9CA3AF',
}

function NewsPage() {
  const [activeVideo, setActiveVideo] = useState<string | null>(null)
  const [newsFilter, setNewsFilter] = useState('All')

  const tags = ['All', ...new Set(MOCK_NEWS.map(n => n.tag))]
  const filteredNews = newsFilter === 'All' ? MOCK_NEWS : MOCK_NEWS.filter(n => n.tag === newsFilter)

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        <div>
          <h1 className="text-2xl font-bold text-white">News & Media</h1>
          <p className="text-white/40 text-sm mt-1">Stay informed with live market news and trading education</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* News feed */}
          <div className="xl:col-span-2 space-y-4">
            <div className="glass-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="live-dot" />
                  <span className="text-sm font-semibold text-white">Market News</span>
                </div>
                <button className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors">
                  <RefreshCw size={14} className="text-white/40" />
                </button>
              </div>

              {/* Tag filters */}
              <div className="flex gap-2 px-5 py-3 overflow-x-auto border-b border-white/[0.05]">
                {tags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setNewsFilter(tag)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                      newsFilter === tag
                        ? 'gradient-primary text-white'
                        : 'text-white/50 hover:text-white/80 hover:bg-white/[0.05]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-white/[0.04]">
                {filteredNews.map((item, i) => (
                  <div key={i} className="px-5 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer group">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                        style={{ background: SENTIMENT_COLOR[item.sentiment] }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white/85 group-hover:text-white transition-colors leading-snug">
                          {item.title}
                        </div>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-xs text-white/35">{item.time}</span>
                          <span className="text-xs font-medium text-white/50">{item.source}</span>
                          <span
                            className="text-xs px-2 py-0.5 rounded-lg font-medium"
                            style={{ background: TAG_COLORS[item.tag] ?? 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)' }}
                          >
                            {item.tag}
                          </span>
                        </div>
                      </div>
                      <ExternalLink size={13} className="text-white/20 group-hover:text-white/50 transition-colors flex-shrink-0 mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TradingView News Widget */}
            <div className="glass-card overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-white">TradingView Timeline</h3>
              </div>
              <iframe
                src="https://www.tradingview.com/embed-widget/timeline/?locale=en#%7B%22feedMode%22%3A%22all_symbols%22%2C%22isTransparent%22%3Atrue%2C%22displayMode%22%3A%22adaptive%22%2C%22width%22%3A%22100%25%22%2C%22height%22%3A400%2C%22colorTheme%22%3A%22dark%22%2C%22utm_source%22%3A%22localhost%22%2C%22utm_medium%22%3A%22widget%22%7D"
                style={{ width: '100%', height: 400, border: 'none' }}
                title="TradingView News"
              />
            </div>
          </div>

          {/* Right panel - videos */}
          <div className="space-y-4">
            {/* Featured video */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-white">Featured Lesson</h3>
              </div>
              {activeVideo ? (
                <div style={{ position: 'relative', paddingTop: '56.25%' }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1`}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Trading Video"
                  />
                </div>
              ) : (
                <div
                  className="relative cursor-pointer group"
                  style={{ paddingTop: '56.25%', background: 'rgba(0,0,0,0.3)' }}
                  onClick={() => setActiveVideo(VIDEOS[0].id)}
                >
                  <img
                    src={`https://img.youtube.com/vi/${VIDEOS[0].id}/hqdefault.jpg`}
                    alt={VIDEOS[0].title}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                      <Play size={22} className="text-white ml-1" />
                    </div>
                  </div>
                </div>
              )}
              {activeVideo && (
                <div className="px-4 py-3">
                  <div className="text-xs font-medium text-white/70">{VIDEOS.find(v=>v.id===activeVideo)?.title}</div>
                  <div className="text-xs text-white/40 mt-0.5">{VIDEOS.find(v=>v.id===activeVideo)?.channel}</div>
                </div>
              )}
            </div>

            {/* Video list */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-white">Trading Education</h3>
              </div>
              <div className="divide-y divide-white/[0.04]">
                {VIDEOS.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setActiveVideo(v.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors text-left ${
                      activeVideo === v.id ? 'bg-purple-500/10' : ''
                    }`}
                  >
                    <div className="relative w-16 h-10 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={`https://img.youtube.com/vi/${v.id}/default.jpg`}
                        alt={v.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <Play size={10} className="text-white" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-white/80 leading-snug line-clamp-2">{v.title}</div>
                      <div className="text-[10px] text-white/35 mt-0.5">{v.channel} · {v.duration}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Economic Calendar widget */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-white">Economic Calendar</h3>
              </div>
              <iframe
                src="https://www.tradingview.com/embed-widget/events/?locale=en#%7B%22colorTheme%22%3A%22dark%22%2C%22isTransparent%22%3Atrue%2C%22width%22%3A%22100%25%22%2C%22height%22%3A280%2C%22importanceFilter%22%3A%220%2C1%22%7D"
                style={{ width: '100%', height: 280, border: 'none' }}
                title="Economic Calendar"
              />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
