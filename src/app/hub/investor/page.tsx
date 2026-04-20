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

const STATUS_META: Record<string, { label: string; style: React.CSSProperties }> = {
  em_analise: {
    label: 'Em analise',
    style: { color: 'var(--warning)', backgroundColor: 'color-mix(in srgb, var(--warning) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--warning) 30%, transparent)' },
  },
  aprovado: {
    label: 'Aprovado',
    style: { color: 'var(--success)', backgroundColor: 'color-mix(in srgb, var(--success) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)' },
  },
  recusado: {
    label: 'Recusado',
    style: { color: 'var(--error)', backgroundColor: 'color-mix(in srgb, var(--error) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--error) 30%, transparent)' },
  },
  aguardando: {
    label: 'Aguardando',
    style: { color: 'var(--on-surface-var)', backgroundColor: 'var(--surface-high)', border: '1px solid var(--outline-var)' },
  },
}

function KPICard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card p-6">
      <div className="label-sm mb-3" style={{ color: 'var(--on-surface-var)' }}>{label}</div>
      <div
        className="text-[32px] font-semibold tracking-tight leading-none"
        style={{ color: 'var(--on-surface)' }}
      >
        {value}
      </div>
      <div className="text-[13px] mt-3" style={{ color: 'var(--on-surface-var)' }}>{sub}</div>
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
      <div
        className="w-5 h-5 rounded-full animate-spin"
        style={{ border: '2px solid var(--outline-var)', borderTopColor: 'var(--primary)' }}
      />
    </div>
  )

  /* KYC gate */
  if (!kycApproved) return (
    <div
      className="min-h-screen p-8 animate-fade-in"
      style={{ backgroundColor: 'var(--surface-dim)' }}
    >
      <div className="card p-10 max-w-md mx-auto mt-20 text-center">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--warning) 10%, transparent)',
            border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L18 17H2L10 2z" stroke="var(--warning)" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M10 8v4M10 14v.01" stroke="var(--warning)" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <h2
          className="text-[20px] font-semibold mb-3"
          style={{ color: 'var(--on-surface)' }}
        >
          Verificacao KYC necessaria
        </h2>
        <p
          className="text-[15px] leading-relaxed mb-8"
          style={{ color: 'var(--on-surface-var)' }}
        >
          O acesso ao portfolio e deal flow exige verificacao de identidade conforme a regulacao CVM 88/2022.
          Complete seu KYC para desbloquear todas as funcionalidades.
        </p>
        <Link href="/hub/investor/kyc" className="btn-filled px-8 py-3 text-[14px]">
          Iniciar verificacao KYC
        </Link>
      </div>
    </div>
  )

  const totalInvested = MOCK_PORTFOLIO.reduce((a, p) => a + p.invested, 0)
  const totalValue    = MOCK_PORTFOLIO.reduce((a, p) => a + p.current_value, 0)
  const totalROI      = Math.round(((totalValue - totalInvested) / totalInvested) * 100)

  return (
    <div
      className="min-h-screen p-8 animate-fade-in"
      style={{ backgroundColor: 'var(--surface-dim)' }}
    >
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="text-[28px] font-semibold leading-tight"
              style={{ color: 'var(--on-surface)' }}
            >
              Portfolio
            </h1>
            <p
              className="text-[15px] mt-1"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Visao consolidada das suas participacoes e deal flow ativo
            </p>
          </div>
          <Link href="/hub/investor/deals" className="btn-outlined text-[13px]">
            Ver deal flow completo
          </Link>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard label="Total investido"  value={`R$${totalInvested.toLocaleString('pt-BR')}`} sub="Capital alocado"          />
          <KPICard label="Valor atual"       value={`R$${totalValue.toLocaleString('pt-BR')}`}    sub="Mark-to-market estimado"  />
          <KPICard label="ROI consolidado"  value={`+${totalROI}%`}                              sub="Retorno sobre capital"    />
          <KPICard label="Empresas"         value={`${MOCK_PORTFOLIO.length}`}                   sub="No portfolio ativo"       />
        </div>

        {/* Cap table */}
        <div className="card overflow-hidden">
          <div
            className="px-6 py-4"
            style={{ borderBottom: '1px solid var(--outline-var)' }}
          >
            <h2
              className="text-[15px] font-semibold"
              style={{ color: 'var(--on-surface)' }}
            >
              Cap table
            </h2>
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
                      <td
                        className="font-medium"
                        style={{ color: 'var(--on-surface)' }}
                      >
                        {c.name}
                      </td>
                      <td style={{ color: 'var(--on-surface-var)' }}>{c.sector}</td>
                      <td style={{ color: 'var(--on-surface-var)' }}>{c.stage}</td>
                      <td className="font-mono text-[13px]" style={{ color: 'var(--on-surface)' }}>{c.equity}%</td>
                      <td className="font-mono text-[13px]" style={{ color: 'var(--on-surface-var)' }}>
                        R${c.invested.toLocaleString('pt-BR')}
                      </td>
                      <td className="font-mono text-[13px] font-medium" style={{ color: 'var(--on-surface)' }}>
                        R${c.current_value.toLocaleString('pt-BR')}
                      </td>
                      <td className="font-semibold text-[13px]" style={{ color: 'var(--success)' }}>
                        +{roi}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Deal flow */}
        <div className="card overflow-hidden">
          <div
            className="px-6 py-4 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--outline-var)' }}
          >
            <h2
              className="text-[15px] font-semibold"
              style={{ color: 'var(--on-surface)' }}
            >
              Deal flow recente
            </h2>
            <Link
              href="/hub/investor/deals"
              className="text-[13px] transition-colors"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Ver tudo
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
                      <td className="font-medium" style={{ color: 'var(--on-surface)' }}>{d.company}</td>
                      <td style={{ color: 'var(--on-surface-var)' }}>{d.sector}</td>
                      <td style={{ color: 'var(--on-surface-var)' }}>{d.stage}</td>
                      <td className="font-mono text-[13px]" style={{ color: 'var(--on-surface)' }}>{d.valuation}</td>
                      <td>
                        <span className="badge text-[11px]" style={meta.style}>{meta.label}</span>
                      </td>
                      <td className="font-mono text-[12px]" style={{ color: 'var(--on-surface-var)' }}>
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
    </div>
  )
}
