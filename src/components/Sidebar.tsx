import { Link, useRouterState } from '@tanstack/react-router'
import { useApp } from '@/contexts/AppContext'
import {
  LayoutDashboard, BookOpen, BarChart2, TrendingUp, Newspaper,
  Shield, CalendarDays, Settings, ChevronLeft, ChevronRight,
  Zap,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard',    label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/journal',      label: 'Journal',     icon: BookOpen },
  { to: '/analytics',   label: 'Analytics',   icon: BarChart2 },
  { to: '/live-charts', label: 'Live Charts', icon: TrendingUp },
  { to: '/news',         label: 'News & Media',icon: Newspaper },
  { to: '/risk-tools',   label: 'Risk Tools',  icon: Shield },
  { to: '/calendar',    label: 'Calendar',    icon: CalendarDays },
  { to: '/settings',    label: 'Settings',    icon: Settings },
]

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, user } = useApp()
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-40
          flex flex-col
          glass-strong
          transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'w-[220px]' : 'w-[64px]'}
          lg:relative lg:z-auto
          ${!sidebarOpen && 'hidden lg:flex'}
        `}
        style={{ borderRight: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 glow-purple">
            <Zap size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="animate-fade-in overflow-hidden">
              <div className="text-sm font-bold text-white leading-tight">TradePulse</div>
              <div className="text-[10px] text-white/40 font-medium">Pro Journal</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon
            const isActive = currentPath === item.to || currentPath.startsWith(item.to + '/')
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  if (window.innerWidth < 1024) setSidebarOpen(false)
                }}
              >
                <Icon size={17} className="flex-shrink-0" />
                {sidebarOpen && <span className="animate-fade-in">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* User mini */}
        {sidebarOpen && user && (
          <div className="px-3 py-4 border-t border-white/[0.06]">
            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0 animate-fade-in">
                <div className="text-sm font-medium text-white truncate">{user.name}</div>
                <div className="text-[11px] text-white/40 truncate">{user.email}</div>
              </div>
            </div>
          </div>
        )}

        {/* Collapse button (desktop) */}
        <button
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full glass-strong items-center justify-center cursor-pointer transition-colors hover:bg-white/10 border border-white/10"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <ChevronLeft size={12} className="text-white/60" /> : <ChevronRight size={12} className="text-white/60" />}
        </button>
      </aside>
    </>
  )
}
