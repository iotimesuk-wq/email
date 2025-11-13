import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ZapCrest TempMail - Disposable Temporary Email',
  description: 'Free temporary disposable email service. Protect your privacy with instant email addresses that auto-delete.',
  keywords: 'temporary email, disposable email, temp mail, zapcrest, fake email, anonymous email',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
