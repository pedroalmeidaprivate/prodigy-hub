import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Prodigy Hub — Plataforma do Ecossistema Prodigy Concept',
  description: 'Tracking de startups, matching de co-founders, deal flow de investidores e inteligência artificial para o ecossistema Prodigy Concept.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  )
}
