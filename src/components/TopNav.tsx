import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Sun, Moon, Bell, LogOut, Menu, ChevronDown, RefreshCw } from 'lucide-react'

export function TopNav() {
  const { user, activeAccount, setActiveAccountId, toggleTheme, theme, logout, setSidebarOpen, sidebarOpen, addToast } = useApp()
  const [acctDropdown, setAcctDropdown] = useState(false)

  const handleLogout = () => {
    logout()
    addToast('Logged out successfully', 'info')
  }

  if (!user) return null

  return (
    <header
      className="h-14 flex items-center justify-between px-4 lg:px-6 glass border-b border-white/[0.06] sticky top-0 z-20 flex-shrink-0"
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Menu size={18} className="text-white/70" />
        </button>

        {/* Account switcher */}
        <div className="relative">
          <button
            onClick={() => setAcctDropdown(v => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass hover:bg-white/[0.08] transition-colors text-sm"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-white/90 hidden sm:block">{activeAccount?.name ?? 'Select Account'}</span>
            <span className="text-white/40 text-xs hidden md:block">{activeAccount?.broker}</span>
            <ChevronDown size={14} className="text-white/50" />
          </button>

          {acctDropdown && (
            <div
              className="absolute top-full left-0 mt-2 w-64 glass-strong rounded-2xl overflow-hidden shadow-2xl z-50 animate-fade-in-up"
              style={{ border: '1px solid rgba(255,255,255,0.12)' }}
            >
              <div className="px-4 py-3 border-b border-white/[0.06]">
                <p className="text-xs text-white/40 font-medium uppercase tracking-wider">Trading Accounts</p>
              </div>
              {user.accounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => { setActiveAccountId(acc.id); setAcctDropdown(false) }}
                  className={`w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.06] transition-colors text-left ${acc.id === user.activeAccountId ? 'bg-white/[0.04]' : ''}`}
                >
                  <div>
                    <div className="text-sm font-medium text-white/90">{acc.name}</div>
                    <div className="text-xs text-white/40">{acc.broker} · {acc.leverage}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-emerald-400">${acc.equity.toLocaleString()}</div>
                    <div className="text-xs text-white/40">{acc.currency}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Account stats - desktop */}
        {activeAccount && (
          <div className="hidden xl:flex items-center gap-4 ml-2">
            <div className="text-xs">
              <span className="text-white/40">Balance </span>
              <span className="font-semibold text-white/90">${activeAccount.balance.toLocaleString()}</span>
            </div>
            <div className="text-xs">
              <span className="text-white/40">Equity </span>
              <span className="font-semibold text-emerald-400">${activeAccount.equity.toLocaleString()}</span>
            </div>
            <div className="text-xs">
              <span className="text-white/40">Margin </span>
              <span className="font-semibold text-amber-400">${activeAccount.margin.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => addToast('Data synced successfully', 'success')}
          className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          title="Sync data"
        >
          <RefreshCw size={16} className="text-white/60" />
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark'
            ? <Sun size={16} className="text-white/60" />
            : <Moon size={16} className="text-white/60" />}
        </button>

        <button
          onClick={() => addToast('No new notifications', 'info')}
          className="relative p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          title="Notifications"
        >
          <Bell size={16} className="text-white/60" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-400 rounded-full" />
        </button>

        <button
          onClick={handleLogout}
          className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          title="Logout"
        >
          <LogOut size={16} className="text-white/60" />
        </button>
      </div>

      {/* Dropdown backdrop */}
      {acctDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setAcctDropdown(false)} />
      )}
    </header>
  )
}
