import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Zap, Eye, EyeOff, BarChart2, TrendingUp, Shield, BookOpen } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: IndexPage,
})

const FEATURES = [
  { icon: BookOpen,  title: 'Trade Journal',     desc: 'Log every trade with full details, tags, and screenshots' },
  { icon: BarChart2, title: 'Analytics',          desc: 'Deep performance insights with win rate, RR, equity curves' },
  { icon: TrendingUp,title: 'Live Charts',        desc: 'TradingView powered charts with indicators & drawing tools' },
  { icon: Shield,    title: 'Risk Management',    desc: 'Built-in position sizing, risk calculators, and daily limits' },
]

function IndexPage() {
  const { isAuthenticated, login, addToast } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('trader@demo.com')
  const [password, setPassword] = useState('demo1234')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated) navigate({ to: '/dashboard' })
  }, [isAuthenticated, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const ok = await login(email, password)
    setLoading(false)
    if (ok) {
      addToast('Welcome back, Trader!', 'success')
      navigate({ to: '/dashboard' })
    } else {
      setError('Invalid credentials. Use trader@demo.com / demo1234')
    }
  }

  return (
    <div className="min-h-screen bg-animated flex">
      {/* Left features panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 flex-1">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center" style={{boxShadow:'0 0 20px rgba(124,58,237,0.4)'}}>
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">TradePulse</div>
              <div className="text-xs text-white/40">Professional Trading Journal</div>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Trade smarter with{' '}
            <span className="gradient-text">real insights</span>
          </h1>
          <p className="text-white/50 mb-10 text-lg leading-relaxed">
            The all-in-one trading journal for serious traders. Track, analyze, and improve your performance.
          </p>

          <div className="space-y-3 stagger-children">
            {FEATURES.map(f => (
              <div key={f.title} className="flex items-start gap-4 glass-card p-4">
                <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                  <f.icon size={16} className="text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{f.title}</div>
                  <div className="text-xs text-white/50 mt-0.5">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex items-center justify-center w-full lg:w-[460px] lg:flex-none p-6">
        <div className="w-full max-w-sm animate-fade-in-up">
          <div className="flex items-center gap-3 mb-8 lg:hidden justify-center">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <div className="text-xl font-bold text-white">TradePulse</div>
          </div>

          <div className="glass-strong rounded-2xl p-8" style={{border:'1px solid rgba(255,255,255,0.12)'}}>
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-sm text-white/45 mb-7">Sign in to your trading journal</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">Email</label>
                <input type="email" className="input-glass" value={email}
                  onChange={e => setEmail(e.target.value)} placeholder="trader@demo.com" required />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5 font-medium">Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input-glass pr-10"
                    value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors">
                    {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-3 py-2.5">{error}</div>
              )}

              <button type="submit" className="btn-primary w-full justify-center py-3 text-base" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <p className="text-xs text-white/40 text-center">
                Demo · <span className="text-white/60 font-medium">trader@demo.com</span> / <span className="text-white/60 font-medium">demo1234</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
