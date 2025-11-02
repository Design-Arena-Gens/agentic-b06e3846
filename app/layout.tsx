import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Video AI Agent - Sora 2',
  description: 'Transform scripts into long-form videos using Sora 2',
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
