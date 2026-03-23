import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'Discovery MVP',
  description: 'Duhovne obnove i hodočašća'
}

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="hr">
      <body>{children}</body>
    </html>
  )
}
