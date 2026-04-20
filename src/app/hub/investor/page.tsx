'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

type Deal = {
  id: string
  company: string
  sector: string
  stage: string
  valuation: string
  status: 'em_analise' | 'aprovado' | 'recusado' | 'aguardando'
  submitted_at: string
}

type PortfolioCompany = {
  id: string
  name: string
  sector: string
  invested: number
  current_value: number
  equity: number
  stage: string
}

const MOCK_DEALS: Deal[] = [
  { id: 'd1', company: 'NovaTech AI',  sector: 'SaaS / IA',   stage: 'Série A', valuation: 'R$12M',  status: 'em_analise', submitted_at: '2026-04-10' },
  { id: 'd2', company: 'FinFlow',      sector: 'Fintech',      stage: 'Seed',    valuation: 'R$4.5M', status: 'aprovado',   submitted_at: '2026-03-28' },
  { id: 'd3', company: 'MedConnect',   sector: 'Healthtech',   stage: 'MVP',     valuation: 'R$2M',   status: 'aguardando', submitted_at: '2026-04-15' },
  { id: 'd4', company: 'LogiTrack',    sector: 'Logística',    stage: 'Tração',  valuation: 'R$6M',   status: 'recusado',   submitted_at: '2026-03-05' },
]

const MOCK_PORTFOLIO: PortfolioCompany[] = [
  { id: 'p1', name: 'FinFlow',    sector: 'Fintech',    invested: 120000, current_value: 165600, equity: 6.0,  stage: 'Tração'  },
  { id: 'p2', name: 'EduSpark',   sector: 'Edtech',     invested: 50000,  current_value: 73500,  equity: 8.5,  stage: 'Série A' },
  { id: 'p3', name: 'GreenRoute', sector: 'Cleantech',  invested: 30000,  current_value: 37500,  equity: 10.0, stage: 'MVP'     },
]

const STATUS_META: Record<string, { label: string; color: string }> = {
  em_analise: { label: 'Em análise', color: 'text-warning border-warning/30 bg-warning/8'  },
  aprovado:   { label: 'Aprovado',   color: 'text-success border-success/30 bg-success/8'  },
  recusado:   { label: 'Recusado',   color: 'text-danger  border-danger/30  bg-danger/8'   },
  aguardando: { label: 'Aguardando', color: 'text-mid     border-line        bg-elevated'   },
}

function KPICard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card p-5">
      <div className="label mb-3">{label}</div>
      <div className="text-hi text-2xl font-semibold tracking-tight">{value}</div>
      <div className="text-lo text-[12px] mt-2">{sub}</div>
    </div>
  )
}

export default function InvestorDashboard() {
  const [kycApproved, setKycApproved] = useState(false)
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data } = await supabase.from('profiles').select('kyc_status').eq('id', user.id).single()
      setKycApproved(data?.kyc_status === 'approved')
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-5 h-5 border border-lo border-t-accent rounded-full animate-spin" />
    </div>
  )

  /* ── KYC gate ── */
  if (!kycApproved) return (
    <div className="max-w-6xl mx-auto p-6 animate-fade-in">
      <div className="card p-8 max-w-lg mx-auto mt-16 text-center">
        <div className="w-10 h-10 rounded-full bg-warning/10 border border-warning/25 flex items-center justify-center mx-auto mb-5">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 1.5l7.5 13.5h-15L9 1.5z" stroke="#F59E0B" strokeWidth="1.4" strokeLinejoin="round"/>
            <path d="M9 7v3.5M9 12.5v.01"         stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </div>
        <h2 className="text-hi text-[17px] font-semibold mb-2">Verificação KYC necessária</h2>
        <p className="text-mid text-[13px] leading-relaxed mb-6">
          O acesso ao portfólio e deal flow exige verificação de identidade conforme a regulação CVM 88/2022.
          Complete seu KYC para desbloquear todas as funcionalidades.
        </p>
        <Link href="/hub/investor/kyc" className="btn-primary px-6 py-2.5 text-[13px]">
          Iniciar verificação KYC
        </Link>
      </div>
    </div>
  )

  const totalInvested = MOCK_PORTFOLIO.reduce((a, p) => a + p.invested, 0)
  const totalValue    = MOCK_PORTFOLIO.reduce((a, p) => a + p.current_value, 0)
  const totalROI      = Math.round(((totalValue - totalInvested) / totalInvested) * 100)

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-hi text-xl font-semibold">Portfólio</h1>
          <p className="text-lo text-[13px] mt-1">Visão consolidada das suas participações e deal flow ativo</p>
        </div>
        <Link href="/hub/investor/deals" className="btn-ghost text-[13px] py-1.5 px-3">
          Ver deal flow completo →
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total investido"   value={`R$${totalInvested.toLocaleString('pt-BR')}`}  sub="Capital alocado"           />
        <KPICard label="Valor atual"        value={`R$${totalValue.toLocaleString('pt-BR')}`}     sub="Mark-to-market estimado"   />
        <KPICard label="ROI consolidado"   value={`+${totalROI}%`}                               sub="Retorno sobre capital"     />
        <KPICard label="Empresas"          value={`${MOCK_PORTFOLIO.length}`}                    sub="No portfólio ativo"        />
      </div>

      {/* Portfolio table */}
      <div className="card">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-hi text-[14px] font-semibold">Cap table</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Setor</th>
                <th>Stage</th>
                <th>Equity</th>
                <th>Investido</th>
                <th>Valor atual</th>
                <th>ROI</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_PORTFOLIO.map(c => {
                const roi = Math.round(((c.current_value - c.invested) / c.invested) * 100)
                return (
                  <tr key={c.id}>
                    <td className="text-hi font-medium">{c.name}</td>
                    <td>{c.sector}</td>
                    <td>{c.stage}</td>
                    <td className="font-mono text-[13px]">{c.equity}%</td>
                    <td className="font-mono text-[13px]">R${c.invested.toLocaleString('pt-BR')}</td>
                    <td className="text-hi font-medium font-mono text-[13px]">R${c.current_value.toLocaleString('pt-BR')}</td>
                    <td className="text-success font-semibold text-[13px]">+{roi}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deal flow */}
      <div className="card">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-hi text-[14px] font-semibold">Deal flow recente</h2>
          <Link href="/hub/investor/deals" className="text-lo text-[12px] hover:text-mid transition-colors">
            Ver tudo →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Setor</th>
                <th>Stage</th>
                <th>Valuation</th>
                <th>Status</th>
                <th>Enviado em</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_DEALS.map(d => {
                const meta = STATUS_META[d.status]
                return (
                  <tr key={d.id} className="cursor-pointer">
                    <td className="text-hi font-medium">{d.company}</td>
                    <td>{d.sector}</td>
                    <td>{d.stage}</td>
                    <td className="font-mono text-[13px]">{d.valuation}</td>
                    <td>
                      <span className={`badge text-[10px] ${meta.color}`}>{meta.label}</span>
                    </td>
                    <td className="font-mono text-[12px]">
                      {new Date(d.submitted_at).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
