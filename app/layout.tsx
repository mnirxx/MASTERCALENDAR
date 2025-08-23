import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Artemis Calendar',
  description: 'Centralized social media calendar',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}