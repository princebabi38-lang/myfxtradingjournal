import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useApp } from '@/contexts/AppContext'
import { Sidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react'

const TOAST_ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { toasts, isAuthenticated } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) navigate({ to: '/' })
  }, [isAuthenticated, navigate])

  return (
    <div className="flex h-screen bg-animated overflow-hidden">
      <Sidebar />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-6 max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Toast stack */}
      <div className="fixed top-16 right-4 z-[100] flex flex-col gap-2">
        {toasts.map(t => {
          const Icon = TOAST_ICONS[t.type]
          return (
            <div key={t.id} className={`toast toast-${t.type}`}>
              <Icon size={16} />
              {t.message}
            </div>
          )
        })}
      </div>
    </div>
  )
}
