import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { AppProvider } from '@/contexts/AppContext'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'TradePulse — Pro Trading Journal' },
      { name: 'description', content: 'Premium trading journal and analytics platform' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider>
          {children}
        </AppProvider>
        <Scripts />
      </body>
    </html>
  )
}
