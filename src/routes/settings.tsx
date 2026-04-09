import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppLayout } from '@/components/AppLayout'
import { useApp } from '@/contexts/AppContext'
import { MOCK_USER } from '@/lib/mockData'
import {
  User, Bell, Shield, Download, Upload, Trash2, Check, Palette, Database,
} from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

type Tab = 'profile' | 'notifications' | 'appearance' | 'data' | 'accounts'

function SettingsPage() {
  const { user, theme, toggleTheme, addToast, trades } = useApp()
  const [tab, setTab] = useState<Tab>('profile')

  // Profile form
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [timezone, setTimezone] = useState('UTC')
  const [currency, setCurrency] = useState('USD')

  // Notification settings
  const [notifs, setNotifs] = useState({
    overtrade: true,
    dailyLimit: true,
    dailyReminder: false,
    weeklyReport: true,
    riskWarning: true,
  })

  const saveProfile = () => addToast('Profile updated successfully', 'success')

  const exportCSV = () => {
    const cols = ['date','time','asset','assetType','direction','entryPrice','exitPrice','stopLoss','takeProfit','lotSize','riskPercent','pnl','strategy','status','notes']
    const rows = trades.map(t => cols.map(c => JSON.stringify((t as any)[c] ?? '')).join(','))
    const csv = [cols.join(','), ...rows].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `tradepulse_export_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    addToast('Trades exported to CSV', 'success')
  }

  const exportJSON = () => {
    const json = JSON.stringify(trades, null, 2)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = `tradepulse_backup_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    addToast('Trades exported to JSON', 'success')
  }

  const TABS: { id: Tab; label: string; icon: typeof User }[] = [
    { id: 'profile',       label: 'Profile',       icon: User },
    { id: 'accounts',      label: 'Accounts',      icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance',    label: 'Appearance',    icon: Palette },
    { id: 'data',          label: 'Data & Export', icon: Database },
  ]

  return (
    <AppLayout>
      <div className="space-y-5 stagger-children">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-white/40 text-sm mt-1">Manage your account and preferences</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-5">
          {/* Sidebar */}
          <div className="lg:w-52 flex-shrink-0">
            <div className="glass-card p-2 space-y-0.5">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                    tab === t.id
                      ? 'gradient-primary text-white'
                      : 'text-white/55 hover:bg-white/[0.06] hover:text-white/80'
                  }`}
                >
                  <t.icon size={16} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-4">
            {tab === 'profile' && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Profile Information</h3>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-2xl font-bold text-white">
                    {name.charAt(0) || 'T'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{name}</div>
                    <div className="text-xs text-white/40">{email}</div>
                    <button className="text-xs text-purple-400 hover:text-purple-300 mt-1 transition-colors">Change avatar</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5 font-medium">Display Name</label>
                    <input className="input-glass" value={name} onChange={e => setName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5 font-medium">Email</label>
                    <input type="email" className="input-glass" value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5 font-medium">Timezone</label>
                    <select className="input-glass" value={timezone} onChange={e => setTimezone(e.target.value)}>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Europe/Berlin">Berlin</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                      <option value="Asia/Singapore">Singapore</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5 font-medium">Base Currency</label>
                    <select className="input-glass" value={currency} onChange={e => setCurrency(e.target.value)}>
                      <option>USD</option><option>EUR</option><option>GBP</option>
                      <option>JPY</option><option>CAD</option><option>AUD</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button onClick={saveProfile} className="btn-primary">Save Changes</button>
                </div>
              </div>
            )}

            {tab === 'accounts' && (
              <div className="space-y-4">
                {MOCK_USER.accounts.map(acc => (
                  <div key={acc.id} className="glass-card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-white">{acc.name}</h3>
                        <p className="text-xs text-white/40">{acc.broker} · {acc.leverage}</p>
                      </div>
                      <span className="badge-win">Active</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Balance', value: `$${acc.balance.toLocaleString()}` },
                        { label: 'Equity', value: `$${acc.equity.toLocaleString()}` },
                        { label: 'Margin', value: `$${acc.margin.toLocaleString()}` },
                        { label: 'Free Margin', value: `$${acc.freeMargin.toLocaleString()}` },
                      ].map(s => (
                        <div key={s.label} className="glass p-3 rounded-xl">
                          <div className="text-xs text-white/40">{s.label}</div>
                          <div className="text-sm font-bold text-white mt-0.5">{s.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={() => addToast('Account management coming soon', 'info')} className="btn-secondary w-full justify-center">
                  + Connect New Account
                </button>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Notification Preferences</h3>
                {[
                  { key: 'overtrade', label: 'Overtrading Alert', desc: 'Alert when you exceed your daily trade limit' },
                  { key: 'dailyLimit', label: 'Daily Loss Limit Warning', desc: 'Warn when approaching your daily loss limit' },
                  { key: 'riskWarning', label: 'Risk Warning', desc: 'Alert when risk per trade exceeds threshold' },
                  { key: 'dailyReminder', label: 'Daily Trading Reminder', desc: 'Reminder to review your trades daily' },
                  { key: 'weeklyReport', label: 'Weekly Performance Report', desc: 'Summary of your weekly trading activity' },
                ].map(n => (
                  <div key={n.key} className="flex items-center justify-between py-3 border-b border-white/[0.05]">
                    <div>
                      <div className="text-sm font-medium text-white/80">{n.label}</div>
                      <div className="text-xs text-white/40 mt-0.5">{n.desc}</div>
                    </div>
                    <label className="switch">
                      <input type="checkbox" checked={(notifs as any)[n.key]}
                        onChange={e => setNotifs(v => ({ ...v, [n.key]: e.target.checked }))} />
                      <span className="switch-track" />
                    </label>
                  </div>
                ))}
              </div>
            )}

            {tab === 'appearance' && (
              <div className="glass-card p-6 space-y-5">
                <h3 className="text-base font-semibold text-white">Appearance</h3>

                <div>
                  <div className="text-sm font-medium text-white/80 mb-3">Color Theme</div>
                  <div className="grid grid-cols-2 gap-3">
                    {['dark', 'light'].map(t => (
                      <button
                        key={t}
                        onClick={t !== theme ? toggleTheme : undefined}
                        className={`p-4 rounded-xl border transition-all text-left ${
                          theme === t
                            ? 'border-purple-400 bg-purple-400/10'
                            : 'border-white/[0.08] hover:border-white/20 glass'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-white capitalize">{t} Mode</span>
                          {theme === t && <Check size={14} className="text-purple-400" />}
                        </div>
                        <div
                          className="h-10 rounded-lg"
                          style={{ background: t === 'dark' ? '#0A0A0F' : '#F2F4F7', border: '1px solid rgba(255,255,255,0.08)' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-white/80 mb-3">Accent Color</div>
                  <div className="flex gap-2">
                    {[
                      'linear-gradient(135deg, #7C3AED, #3B82F6)',
                      'linear-gradient(135deg, #059669, #10B981)',
                      'linear-gradient(135deg, #D97706, #F59E0B)',
                      'linear-gradient(135deg, #DC2626, #EF4444)',
                      'linear-gradient(135deg, #0891B2, #06B6D4)',
                      'linear-gradient(135deg, #7C3AED, #EC4899)',
                    ].map((g, i) => (
                      <button
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-white/20 hover:border-white/60 transition-colors"
                        style={{ background: g }}
                        onClick={() => addToast('Accent color updated', 'success')}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between py-3 border-t border-white/[0.06]">
                  <div>
                    <div className="text-sm font-medium text-white/80">Compact Mode</div>
                    <div className="text-xs text-white/40">Reduce spacing for more data density</div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" onChange={() => addToast('Compact mode toggled', 'info')} />
                    <span className="switch-track" />
                  </label>
                </div>
              </div>
            )}

            {tab === 'data' && (
              <div className="space-y-4">
                <div className="glass-card p-6">
                  <h3 className="text-base font-semibold text-white mb-4">Export Data</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 glass rounded-xl">
                      <div>
                        <div className="text-sm font-medium text-white/80">Export to CSV</div>
                        <div className="text-xs text-white/40 mt-0.5">{trades.length} trades ready to export</div>
                      </div>
                      <button onClick={exportCSV} className="btn-secondary btn-sm">
                        <Download size={14} /> CSV
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 glass rounded-xl">
                      <div>
                        <div className="text-sm font-medium text-white/80">Export to JSON</div>
                        <div className="text-xs text-white/40 mt-0.5">Full data backup including all metadata</div>
                      </div>
                      <button onClick={exportJSON} className="btn-secondary btn-sm">
                        <Download size={14} /> JSON
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 glass rounded-xl">
                      <div>
                        <div className="text-sm font-medium text-white/80">Import from MT5</div>
                        <div className="text-xs text-white/40 mt-0.5">Upload MT5 trade history file (.html/.csv)</div>
                      </div>
                      <button onClick={() => addToast('MT5 import coming soon', 'info')} className="btn-secondary btn-sm">
                        <Upload size={14} /> Import
                      </button>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-base font-semibold text-white mb-4">Data Management</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 glass rounded-xl">
                      <div>
                        <div className="text-sm font-medium text-white/80">Cloud Backup</div>
                        <div className="text-xs text-white/40 mt-0.5">Last backup: Never</div>
                      </div>
                      <button onClick={() => addToast('Cloud backup initiated', 'success')} className="btn-primary btn-sm">
                        Backup Now
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 border border-red-500/20 rounded-xl bg-red-500/5">
                      <div>
                        <div className="text-sm font-medium text-red-400">Clear All Trade Data</div>
                        <div className="text-xs text-white/40 mt-0.5">This action cannot be undone</div>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure? This will delete all trade data permanently.')) {
                            localStorage.removeItem('tj_trades')
                            addToast('All trade data cleared', 'warning')
                          }
                        }}
                        className="btn-danger btn-sm"
                      >
                        <Trash2 size={13} /> Clear
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
