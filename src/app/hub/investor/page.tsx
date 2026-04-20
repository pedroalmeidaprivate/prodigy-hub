'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

const MOCK_PORTFOLIO = [
  { name: 'Normalizze', sector: 'Fintech',   equity: 8.5,  invested: 50000,   current_value: 73500,  roi: 47, stage: 'MVP'     },
  { name: 'Hermoon',    sector: 'Agronegócio',equity: 6.0, invested: 120000,  current_value: 165600, roi: 38, stage: 'Tração'  },
  { name: 'Bayt Lahm',  sector: 'Healthtech', equity: 10.0, invested: 30000,  current_value: 37500,  roi: 25, stage: 'Ideação' },
]

const MOCK_DEALS = [
  { name: 'NovaTech AI', sector: 'SaaS/IA',    stage: 'MVP',    raise: 500000, progress: 62, esg: 74, close: '31/07/2026', min_ticket: 10000  },
  { name: 'AgroScan',    sector: 'Agritech',    stage: 'Tração', raise: 1200000, progress: 28, esg: 88, close: '30/06/2026', min_ticket: 25000 },
  { name: 'MedFirst',    sector: 'Healthtech',  stage: 'Ideação',raise: 300000, progress: 12, esg: 91, close: '15/08/2026', min_ticket: 5000  },
]

export default function InvestorDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [kycStatus, setKycStatus] = useState<string>('pending')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single()
        .then(({ data }) => { setProfile(data); setKycStatus(data?.kyc_status || 'pending') })
    })
  }, [])

  const isApproved = kycStatus === 'approved'
  const totalInvested = MOCK_PORTFOLIO.reduce((a, p) => a + p.invested, 0)
  const totalValue    = MOCK_PORTFOLIO.reduce((a, p) => a + p.current_value, 0)
  const avgROI        = Math.round(MOCK_PORTFOLIO.reduce((a, p) => a + p.roi, 0) / MOCK_PORTFOLIO.length)

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-white text-2xl font-extrabold">Área do Investidor</h1>
          <p className="text-white/50 text-sm mt-1">Portfólio exclusivo Prodigy Concept S/A</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold ${
          isApproved ? 'bg-green-500/15 border-green-500/25 text-green-400'
                     : 'bg-yellow-500/15 border-yellow-500/25 text-yellow-400'
        }`}>
          <span>{isApproved ? '✅' : '⚠️'}</span>
          {isApproved ? 'KYC Aprovado' : 'KYC Pendente'}
        </div>
      </div>

      {/* KYC gate */}
      {!isApproved && (
        <div className="bg-yellow-500/10 border border-yellow-500/25 rounded-2xl p-6 flex items-start gap-5">
          <span className="text-3xl flex-shrink-0">🛡️</span>
          <div>
            <div className="text-white font-bold mb-1">Conclua seu KYC para acessar o portfólio completo</div>
            <p className="text-white/60 text-sm mb-4 leading-relaxed">
              A verificação KYC/CVM é obrigatória para visualizar deals, fazer investimentos e acessar relatórios exclusivos. O processo é 100% digital e leva menos de 10 minutos.
            </p>
            <Link href="/hub/investor/kyc"
              className="inline-flex bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl px-5 py-2.5 text-sm transition-colors">
              Iniciar verificação KYC →
            </Link>
          </div>
        </div>
      )}

      {/* Portfolio summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Investido',    value: `R$${totalInvested.toLocaleString('pt-BR')}`,   icon: '💰' },
          { label: 'Valor Atual',        value: `R$${totalValue.toLocaleString('pt-BR')}`,      icon: '📈' },
          { label: 'ROI Médio',          value: `+${avgROI}%`,                                   icon: '🎯' },
          { label: 'Empresas no Portf.', value: `${MOCK_PORTFOLIO.length}`,                      icon: '🏢' },
        ].map((s, i) => (
          <div key={i} className={`bg-white/4 border border-white/10 rounded-2xl p-5 ${!isApproved ? 'opacity-40 pointer-events-none select-none filter blur-sm' : ''}`}>
            <div className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">{s.icon} {s.label}</div>
            <div className="text-white text-2xl font-extrabold">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Cap table */}
      <div className={`${!isApproved ? 'opacity-30 pointer-events-none select-none' : ''}`}>
        <h2 className="text-white font-extrabold text-lg mb-4">Seu Portfólio</h2>
        <div className="bg-white/4 border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8">
                <th className="text-white/40 text-left px-5 py-3 font-semibold">Empresa</th>
                <th className="text-white/40 text-left px-5 py-3 font-semibold">Setor</th>
                <th className="text-white/40 text-right px-5 py-3 font-semibold">Equity</th>
                <th className="text-white/40 text-right px-5 py-3 font-semibold">Investido</th>
                <th className="text-white/40 text-right px-5 py-3 font-semibold">Valor Atual</th>
                <th className="text-white/40 text-right px-5 py-3 font-semibold">ROI</th>
                <th className="text-white/40 text-left px-5 py-3 font-semibold">Fase</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_PORTFOLIO.map((p, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/4 transition-colors">
                  <td className="px-5 py-4 text-white font-semibold">{p.name}</td>
                  <td className="px-5 py-4 text-white/60">{p.sector}</td>
                  <td className="px-5 py-4 text-right text-white/80">{p.equity}%</td>
                  <td className="px-5 py-4 text-right text-white/80">R${p.invested.toLocaleString('pt-BR')}</td>
                  <td className="px-5 py-4 text-right text-white font-bold">R${p.current_value.toLocaleString('pt-BR')}</td>
                  <td className="px-5 py-4 text-right text-green-400 font-bold">+{p.roi}%</td>
                  <td className="px-5 py-4">
                    <span className="bg-primary/15 text-primary text-xs font-bold px-2 py-1 rounded-lg">{p.stage}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deal flow preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-extrabold text-lg">Deal Flow Aberto</h2>
          <Link href="/hub/investor/deals" className="text-primary text-sm font-semibold hover:underline">Ver todos →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_DEALS.map((deal, i) => (
            <div key={i} className={`bg-white/4 border border-white/10 rounded-2xl p-5 space-y-3 ${!isApproved ? 'opacity-30 pointer-events-none select-none' : 'hover:border-primary/30 transition-all cursor-pointer'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-white font-bold">{deal.name}</div>
                  <div className="text-white/40 text-xs mt-0.5">{deal.sector} · {deal.stage}</div>
                </div>
                <span className="bg-green-500/15 text-green-400 text-xs font-bold border border-green-500/25 rounded-lg px-2 py-1">Aberto</span>
              </div>
              <div>
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>Captação</span>
                  <span>{deal.progress}%</span>
                </div>
                <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${deal.progress}%` }} />
                </div>
                <div className="text-white/40 text-xs mt-1">R${(deal.raise * deal.progress / 100).toLocaleString('pt-BR')} / R${deal.raise.toLocaleString('pt-BR')}</div>
              </div>
              <div className="flex justify-between text-xs">
                <div><span className="text-white/40">Ticket mín.:</span> <span className="text-white font-semibold">R${deal.min_ticket.toLocaleString('pt-BR')}</span></div>
                <div><span className="text-white/40">ESG:</span> <span className="text-green-400 font-bold">{deal.esg}/100</span></div>
              </div>
              <div className="text-white/30 text-xs">Fecha em {deal.close}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
