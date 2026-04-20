'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import type { Startup, KanbanItem } from '@/types'

const MOCK_STARTUP: Startup = {
  id: 'demo', founder_id: 'demo', name: 'NovaTech AI',
  description: 'SaaS de automação de processos com IA generativa', sector: 'SaaS / IA',
  phase: 'mvp', logo_url: '', website_url: '',
  mrr: 8500, arr: 102000, cac: 320, churn_rate: 3.2, created_at: '',
}
const MOCK_KANBAN: Record<string, KanbanItem[]> = {
  ideacao: [{ id:'k1', startup_id:'demo', title:'Validar problema com 50 entrevistas', description:'', phase:'ideacao', priority:'high', order_index:0, created_at:'' }],
  mvp:     [
    { id:'k2', startup_id:'demo', title:'Lançar MVP para 100 beta users', description:'', phase:'mvp', priority:'high', order_index:0, created_at:'' },
    { id:'k3', startup_id:'demo', title:'Integrar pagamento via Stripe', description:'', phase:'mvp', priority:'medium', order_index:1, created_at:'' },
  ],
  tracao:  [{ id:'k4', startup_id:'demo', title:'Atingir R$10k MRR', description:'', phase:'tracao', priority:'high', order_index:0, created_at:'' }],
  scaleup: [],
}

const PHASES = [
  { key: 'ideacao',  label: 'Ideação'  },
  { key: 'mvp',      label: 'MVP'      },
  { key: 'tracao',   label: 'Tração'   },
  { key: 'scaleup',  label: 'Scale-up' },
]

const PHASE_BADGE_STYLES: Record<string, React.CSSProperties> = {
  ideacao:  { color: 'var(--info)',    backgroundColor: 'color-mix(in srgb, var(--info) 10%, transparent)',    border: '1px solid color-mix(in srgb, var(--info) 30%, transparent)'    },
  mvp:      { color: 'var(--warning)', backgroundColor: 'color-mix(in srgb, var(--warning) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--warning) 30%, transparent)' },
  tracao:   { color: 'var(--success)', backgroundColor: 'color-mix(in srgb, var(--success) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)' },
  scaleup:  { color: 'var(--primary)', backgroundColor: 'var(--primary-container)',                             border: '1px solid color-mix(in srgb, var(--primary) 30%, transparent)' },
}

const PRIORITY_STYLES: Record<string, React.CSSProperties> = {
  high:   { color: 'var(--error)',   backgroundColor: 'color-mix(in srgb, var(--error) 10%, transparent)',   border: '1px solid color-mix(in srgb, var(--error) 30%, transparent)'   },
  medium: { color: 'var(--warning)', backgroundColor: 'color-mix(in srgb, var(--warning) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--warning) 30%, transparent)' },
  low:    { color: 'var(--on-surface-var)', backgroundColor: 'var(--surface-high)', border: '1px solid var(--outline-var)' },
}
const PRIORITY_LABELS: Record<string, string> = { high: 'Alta', medium: 'Média', low: 'Baixa' }
const PHASE_LABELS: Record<string, string> = { ideacao:'Ideação', mvp:'MVP', tracao:'Tração', scaleup:'Scale-up' }

function KPICard({
  label, value, context, trend,
}: {
  label: string; value: string; context: string; trend?: 'up' | 'down' | 'neutral'
}) {
  const trendColor =
    trend === 'up'   ? 'var(--success)' :
    trend === 'down' ? 'var(--error)'   :
    'var(--on-surface-var)'

  return (
    <div className="card p-6">
      <div className="label-sm mb-3" style={{ color: 'var(--on-surface-var)' }}>{label}</div>
      <div
        className="text-[32px] font-semibold tracking-tight leading-none"
        style={{ color: 'var(--on-surface)' }}
      >
        {value}
      </div>
      <div className="flex items-center gap-1 mt-3 text-[12px] font-medium" style={{ color: trendColor }}>
        {trend === 'up' && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 7L5 3l3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {trend === 'down' && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 3l3 4 3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {context}
      </div>
    </div>
  )
}

export default function FounderDashboard() {
  const [startup, setStartup] = useState<Startup>(MOCK_STARTUP)
  const [kanban, setKanban]   = useState(MOCK_KANBAN)
  const [loading, setLoading] = useState(true)
  const [insight, setInsight] = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data } = await supabase.from('startups').select('*').eq('founder_id', user.id).single()
      if (data) setStartup(data)
      const { data: items } = await supabase.from('kanban_items').select('*').eq('startup_id', data?.id || '')
      if (items?.length) {
        const grouped = { ideacao: [], mvp: [], tracao: [], scaleup: [] } as Record<string, KanbanItem[]>
        items.forEach(item => { grouped[item.phase]?.push(item) })
        setKanban(grouped)
      }
      setLoading(false)
    }
    load()
    setTimeout(() => setInsight(
      'Com base no MRR atual (R$8.5k) e CAC (R$320), seu LTV:CAC está em ~2.6x. O benchmark Prodigy para scale-up é 3x+. Priorize redução de churn em 1pp ou aumento do ticket médio em 12% antes da próxima rodada.'
    ), 1200)
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div
        className="w-5 h-5 rounded-full animate-spin"
        style={{ border: '2px solid var(--outline-var)', borderTopColor: 'var(--primary)' }}
      />
    </div>
  )

  const phaseBadgeStyle = PHASE_BADGE_STYLES[startup.phase] || PHASE_BADGE_STYLES.mvp

  return (
    <div
      className="min-h-screen p-8 animate-fade-in"
      style={{ backgroundColor: 'var(--surface-dim)' }}
    >
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Page header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="text-[28px] font-semibold leading-tight"
              style={{ color: 'var(--on-surface)' }}
            >
              {startup.name}
            </h1>
            <p
              className="text-[15px] mt-1"
              style={{ color: 'var(--on-surface-var)' }}
            >
              {startup.description} · {startup.sector}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span
              className="badge"
              style={phaseBadgeStyle}
            >
              {PHASE_LABELS[startup.phase]}
            </span>
            <Link href="/hub/founder/ai" className="btn-outlined text-[13px]">
              Analisar startup
            </Link>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard label="MRR"        value={`R$${startup.mrr.toLocaleString('pt-BR')}`}  context="+12% vs. mês anterior"  trend="up"      />
          <KPICard label="ARR"        value={`R$${startup.arr.toLocaleString('pt-BR')}`}  context="Projeção anualizada"     trend="neutral" />
          <KPICard label="CAC"        value={`R$${startup.cac}`}                           context="-5% vs. mês anterior"   trend="up"      />
          <KPICard label="Churn Rate" value={`${startup.churn_rate}%`}                    context="Meta: abaixo de 2%"      trend="down"    />
        </div>

        {/* AI Insight */}
        {insight && (
          <div
            className="card-outlined p-5 animate-in-up"
            style={{ borderLeft: '3px solid var(--primary)' }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{
                  backgroundColor: 'var(--primary-container)',
                  border: '1px solid color-mix(in srgb, var(--primary) 30%, transparent)',
                }}
              >
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path
                    d="M6.5 1a5.5 5.5 0 100 11A5.5 5.5 0 006.5 1zm0 3.5v3.5M6.5 9.5v.01"
                    stroke="var(--primary)" strokeWidth="1.4" strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-widest mb-1.5"
                  style={{ color: 'var(--primary)' }}
                >
                  Analise de IA — Prodigy Hub
                </div>
                <p
                  className="text-[14px] leading-relaxed"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  {insight}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Kanban */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[17px] font-semibold"
              style={{ color: 'var(--on-surface)' }}
            >
              Kanban
            </h2>
            <Link
              href="/hub/founder/kanban"
              className="text-[13px] transition-colors"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Ver tudo
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {PHASES.map(phase => (
              <div key={phase.key} className="card overflow-hidden">
                {/* Column header */}
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: '1px solid var(--outline-var)' }}
                >
                  <span
                    className="badge text-[11px]"
                    style={PHASE_BADGE_STYLES[phase.key]}
                  >
                    {phase.label}
                  </span>
                  <span
                    className="text-[12px] font-semibold tabular-nums"
                    style={{ color: 'var(--on-surface-var)' }}
                  >
                    {(kanban[phase.key] || []).length}
                  </span>
                </div>
                {/* Cards */}
                <div className="p-3 space-y-2 min-h-[140px]">
                  {(kanban[phase.key] || []).map(item => (
                    <div
                      key={item.id}
                      className="rounded-xl p-3 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: 'var(--surface-high)',
                        border: '1px solid var(--outline-var)',
                      }}
                    >
                      <p
                        className="text-[13px] leading-snug mb-2.5"
                        style={{ color: 'var(--on-surface)' }}
                      >
                        {item.title}
                      </p>
                      <span
                        className="badge text-[10px]"
                        style={PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.low}
                      >
                        {PRIORITY_LABELS[item.priority] || 'Baixa'}
                      </span>
                    </div>
                  ))}
                  {!(kanban[phase.key] || []).length && (
                    <div
                      className="flex items-center justify-center h-20 rounded-xl"
                      style={{
                        border: '1.5px dashed var(--outline-var)',
                      }}
                    >
                      <span
                        className="text-[12px]"
                        style={{ color: 'var(--on-surface-var)' }}
                      >
                        Nenhuma tarefa
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
