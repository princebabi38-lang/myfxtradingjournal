// Mock trade data for demo purposes
export interface Trade {
  id: string
  date: string
  time: string
  asset: string
  assetType: 'Forex' | 'Crypto' | 'Stocks'
  direction: 'Buy' | 'Sell'
  entryPrice: number
  exitPrice: number
  stopLoss: number
  takeProfit: number
  lotSize: number
  riskPercent: number
  pnl: number
  strategy: string
  notes: string
  tags: string[]
  status: 'Win' | 'Loss' | 'Breakeven'
  screenshotUrl?: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  accounts: TradingAccount[]
  activeAccountId: string
}

export interface TradingAccount {
  id: string
  name: string
  broker: string
  balance: number
  equity: number
  margin: number
  freeMargin: number
  leverage: string
  currency: string
}

export const MOCK_USER: User = {
  id: 'user-001',
  name: 'Alex Trader',
  email: 'trader@demo.com',
  accounts: [
    {
      id: 'acc-001',
      name: 'Main Account',
      broker: 'IC Markets',
      balance: 10000,
      equity: 10450,
      margin: 320,
      freeMargin: 10130,
      leverage: '1:100',
      currency: 'USD',
    },
    {
      id: 'acc-002',
      name: 'Prop Firm',
      broker: 'FTMO',
      balance: 50000,
      equity: 51200,
      margin: 800,
      freeMargin: 50400,
      leverage: '1:30',
      currency: 'USD',
    },
  ],
  activeAccountId: 'acc-001',
}

export const MOCK_TRADES: Trade[] = [
  { id: 't-001', date: '2026-04-09', time: '09:30', asset: 'EUR/USD', assetType: 'Forex', direction: 'Buy', entryPrice: 1.0820, exitPrice: 1.0870, stopLoss: 1.0790, takeProfit: 1.0900, lotSize: 0.5, riskPercent: 1.5, pnl: 250, strategy: 'Trend Follow', notes: 'Clean breakout above H4 resistance.', tags: ['breakout', 'H4'], status: 'Win' },
  { id: 't-002', date: '2026-04-09', time: '14:20', asset: 'BTC/USD', assetType: 'Crypto', direction: 'Sell', entryPrice: 82500, exitPrice: 81200, stopLoss: 83500, takeProfit: 80000, lotSize: 0.05, riskPercent: 2.0, pnl: 650, strategy: 'Reversal', notes: 'Bearish engulfing at resistance zone.', tags: ['reversal', 'crypto'], status: 'Win' },
  { id: 't-003', date: '2026-04-08', time: '10:15', asset: 'GBP/JPY', assetType: 'Forex', direction: 'Buy', entryPrice: 192.50, exitPrice: 191.80, stopLoss: 191.50, takeProfit: 194.00, lotSize: 0.3, riskPercent: 1.0, pnl: -210, strategy: 'Scalp', notes: 'Stopped out on news spike.', tags: ['scalp', 'news'], status: 'Loss' },
  { id: 't-004', date: '2026-04-08', time: '15:40', asset: 'AAPL', assetType: 'Stocks', direction: 'Buy', entryPrice: 212.30, exitPrice: 215.80, stopLoss: 210.00, takeProfit: 218.00, lotSize: 10, riskPercent: 1.2, pnl: 350, strategy: 'Earnings Play', notes: 'Pre-earnings momentum.', tags: ['stocks', 'momentum'], status: 'Win' },
  { id: 't-005', date: '2026-04-07', time: '11:00', asset: 'USD/JPY', assetType: 'Forex', direction: 'Sell', entryPrice: 151.20, exitPrice: 151.20, stopLoss: 151.80, takeProfit: 150.00, lotSize: 0.4, riskPercent: 1.5, pnl: 0, strategy: 'Range Trade', notes: 'Moved stop to breakeven, spiked out.', tags: ['range', 'breakeven'], status: 'Breakeven' },
  { id: 't-006', date: '2026-04-07', time: '08:45', asset: 'ETH/USD', assetType: 'Crypto', direction: 'Buy', entryPrice: 3420, exitPrice: 3580, stopLoss: 3350, takeProfit: 3650, lotSize: 0.2, riskPercent: 2.0, pnl: 320, strategy: 'Trend Follow', notes: 'Strong support bounce.', tags: ['support', 'crypto'], status: 'Win' },
  { id: 't-007', date: '2026-04-04', time: '12:30', asset: 'EUR/GBP', assetType: 'Forex', direction: 'Sell', entryPrice: 0.8560, exitPrice: 0.8620, stopLoss: 0.8600, takeProfit: 0.8480, lotSize: 0.6, riskPercent: 1.8, pnl: -360, strategy: 'Reversal', notes: 'Entered too early, trend continued up.', tags: ['mistake', 'reversal'], status: 'Loss' },
  { id: 't-008', date: '2026-04-04', time: '16:00', asset: 'TSLA', assetType: 'Stocks', direction: 'Buy', entryPrice: 245.00, exitPrice: 258.50, stopLoss: 240.00, takeProfit: 260.00, lotSize: 5, riskPercent: 1.5, pnl: 675, strategy: 'Momentum', notes: 'Broke above key weekly level.', tags: ['stocks', 'breakout'], status: 'Win' },
  { id: 't-009', date: '2026-04-03', time: '09:00', asset: 'XAU/USD', assetType: 'Forex', direction: 'Buy', entryPrice: 3050, exitPrice: 3080, stopLoss: 3030, takeProfit: 3100, lotSize: 0.1, riskPercent: 1.0, pnl: 300, strategy: 'Trend Follow', notes: 'Gold demand zone reaction.', tags: ['gold', 'trend'], status: 'Win' },
  { id: 't-010', date: '2026-04-03', time: '13:45', asset: 'AUD/USD', assetType: 'Forex', direction: 'Sell', entryPrice: 0.6320, exitPrice: 0.6280, stopLoss: 0.6360, takeProfit: 0.6250, lotSize: 0.5, riskPercent: 1.5, pnl: 200, strategy: 'Scalp', notes: 'Asian session range break.', tags: ['scalp', 'asia'], status: 'Win' },
  { id: 't-011', date: '2026-04-02', time: '10:20', asset: 'EUR/USD', assetType: 'Forex', direction: 'Sell', entryPrice: 1.0790, exitPrice: 1.0840, stopLoss: 1.0820, takeProfit: 1.0720, lotSize: 0.5, riskPercent: 1.5, pnl: -250, strategy: 'Trend Follow', notes: 'News reversed direction.', tags: ['news', 'loss'], status: 'Loss' },
  { id: 't-012', date: '2026-04-02', time: '14:00', asset: 'BTC/USD', assetType: 'Crypto', direction: 'Buy', entryPrice: 80500, exitPrice: 83200, stopLoss: 79000, takeProfit: 85000, lotSize: 0.1, riskPercent: 2.0, pnl: 2700, strategy: 'Breakout', notes: 'Daily close above 80K confirmed.', tags: ['crypto', 'breakout'], status: 'Win' },
  { id: 't-013', date: '2026-04-01', time: '11:30', asset: 'NAS100', assetType: 'Stocks', direction: 'Buy', entryPrice: 18200, exitPrice: 18350, stopLoss: 18100, takeProfit: 18500, lotSize: 1, riskPercent: 1.2, pnl: 150, strategy: 'Index Trade', notes: 'Fed pivot speculation.', tags: ['index', 'macro'], status: 'Win' },
  { id: 't-014', date: '2026-04-01', time: '09:15', asset: 'GBP/USD', assetType: 'Forex', direction: 'Buy', entryPrice: 1.2680, exitPrice: 1.2640, stopLoss: 1.2620, takeProfit: 1.2780, lotSize: 0.4, riskPercent: 1.0, pnl: -160, strategy: 'Scalp', notes: 'Weak signal, overtraded.', tags: ['scalp', 'mistake'], status: 'Loss' },
  { id: 't-015', date: '2026-03-31', time: '10:00', asset: 'USD/CAD', assetType: 'Forex', direction: 'Sell', entryPrice: 1.3520, exitPrice: 1.3460, stopLoss: 1.3560, takeProfit: 1.3420, lotSize: 0.6, riskPercent: 1.5, pnl: 360, strategy: 'Trend Follow', notes: 'Oil correlation play.', tags: ['macro', 'trend'], status: 'Win' },
]

export const STRATEGIES = ['Trend Follow', 'Reversal', 'Scalp', 'Breakout', 'Range Trade', 'Momentum', 'Earnings Play', 'Index Trade', 'Swing Trade']
export const ASSET_TYPES = ['Forex', 'Crypto', 'Stocks'] as const
export const COMMON_ASSETS = {
  Forex: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY', 'AUD/USD', 'USD/CAD', 'EUR/GBP', 'XAU/USD', 'NZD/USD', 'USD/CHF'],
  Crypto: ['BTC/USD', 'ETH/USD', 'SOL/USD', 'BNB/USD', 'ADA/USD', 'XRP/USD'],
  Stocks: ['AAPL', 'TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMZN', 'META', 'NAS100', 'SPX500', 'US30'],
}
