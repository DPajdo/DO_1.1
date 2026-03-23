import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { discoveryCopy } from '@/lib/discovery/copy'

export const metadata: Metadata = {
  title: discoveryCopy.pageTitle,
  description: discoveryCopy.heroDescription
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
