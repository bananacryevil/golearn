import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GoLearn - Adaptive Curriculum',
  description: 'AI-powered adaptive Go learning system',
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
