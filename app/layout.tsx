import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Porchlight Austin | Housing help and local services',
  description:
    'Explore housing, rent, legal, shelter and utility resources in Austin and Travis County. Make a private plan in English or Spanish.',
  icons: { icon: '/favicon.svg' },
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
