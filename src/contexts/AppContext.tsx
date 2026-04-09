import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { Trade, User, TradingAccount } from '@/lib/mockData'
import { MOCK_USER, MOCK_TRADES } from '@/lib/mockData'

type Theme = 'dark' | 'light'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
}

interface AppContextType {
  // Auth
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void

  // Account
  activeAccount: TradingAccount | null
  setActiveAccountId: (id: string) => void

  // Trades
  trades: Trade[]
  addTrade: (trade: Omit<Trade, 'id'>) => void
  updateTrade: (id: string, trade: Partial<Trade>) => void
  deleteTrade: (id: string) => void

  // Theme
  theme: Theme
  toggleTheme: () => void

  // Toasts
  toasts: Toast[]
  addToast: (message: string, type?: Toast['type']) => void

  // Sidebar
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [trades, setTrades] = useState<Trade[]>([])
  const [theme, setTheme] = useState<Theme>('dark')
  const [toasts, setToasts] = useState<Toast[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Init from localStorage
  useEffect(() => {
    const storedAuth = localStorage.getItem('tj_auth')
    const storedTrades = localStorage.getItem('tj_trades')
    const storedTheme = localStorage.getItem('tj_theme') as Theme | null

    if (storedAuth) {
      try { setUser(JSON.parse(storedAuth)) } catch {}
    }
    if (storedTrades) {
      try { setTrades(JSON.parse(storedTrades)) } catch { setTrades(MOCK_TRADES) }
    } else {
      setTrades(MOCK_TRADES)
      localStorage.setItem('tj_trades', JSON.stringify(MOCK_TRADES))
    }
    if (storedTheme) setTheme(storedTheme)
  }, [])

  // Apply theme to body
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-mode')
    } else {
      document.body.classList.remove('light-mode')
    }
    localStorage.setItem('tj_theme', theme)
  }, [theme])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    // Demo credentials
    if (email === 'trader@demo.com' && password === 'demo1234') {
      setUser(MOCK_USER)
      localStorage.setItem('tj_auth', JSON.stringify(MOCK_USER))
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('tj_auth')
  }, [])

  const setActiveAccountId = useCallback((id: string) => {
    setUser(prev => {
      if (!prev) return prev
      const updated = { ...prev, activeAccountId: id }
      localStorage.setItem('tj_auth', JSON.stringify(updated))
      return updated
    })
  }, [])

  const activeAccount = user?.accounts.find(a => a.id === user.activeAccountId) ?? null

  const persistTrades = (t: Trade[]) => {
    localStorage.setItem('tj_trades', JSON.stringify(t))
  }

  const addTrade = useCallback((trade: Omit<Trade, 'id'>) => {
    const newTrade: Trade = { ...trade, id: `t-${Date.now()}` }
    setTrades(prev => {
      const updated = [newTrade, ...prev]
      persistTrades(updated)
      return updated
    })
  }, [])

  const updateTrade = useCallback((id: string, updates: Partial<Trade>) => {
    setTrades(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, ...updates } : t)
      persistTrades(updated)
      return updated
    })
  }, [])

  const deleteTrade = useCallback((id: string) => {
    setTrades(prev => {
      const updated = prev.filter(t => t.id !== id)
      persistTrades(updated)
      return updated
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark')
  }, [])

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = `toast-${Date.now()}`
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  return (
    <AppContext.Provider value={{
      user, isAuthenticated: !!user,
      login, logout,
      activeAccount, setActiveAccountId,
      trades, addTrade, updateTrade, deleteTrade,
      theme, toggleTheme,
      toasts, addToast,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
