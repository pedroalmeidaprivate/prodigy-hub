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
  { key: 'ideacao',  label: 'Ideação',  color: 'text-info  border-info/30  bg-info/8' },
  { key: 'mvp',      label: 'MVP',      color: 'text-warning border-warning/30 bg-warning/8' },
  { key: 'tracao',   label: 'Tração',   color: 'text-success border-success/30 bg-success/8' },
  { key: 'scaleup',  label: 'Scale-up', color: 'text-accent border-accent-border bg-accent-dim' },
]

const PRIORITY: Record<string, { label: string; color: string }> = {
  high:   { label: 'Alta',   color: 'text-danger  border-danger/30  bg-danger/8'  },
  medium: { label: 'Média',  color: 'text-warning border-warning/30 bg-warning/8' },
  low:    { label: 'Baixa',  color: 'text-mid     border-line        bg-elevated'  },
}

const PHASE_LABELS: Record<string, string> = { ideacao:'Ideação', mvp:'MVP', tracao:'Tração', scaleup:'Scale-up' }

function KPICard({ label, value, context, trend }: { label: string; value: string; context: string; trend?: 'up'|'down'|'neutral' }) {
  return (
    <div className="card p-5">
      <div className="label mb-3">{label}</div>
      <div className="text-hi text-2xl font-semibold tracking-tight">{value}</div>
      <div className={`flex items-center gap-1 mt-2 text-[12px] font-medium ${
        trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-lo'
      }`}>
        {trend === 'up' && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 7L5 3l3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        {trend === 'down' && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 3l3 4 3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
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
      <div className="w-5 h-5 border border-lo border-t-accent rounded-full animate-spin" />
    </div>
  )

  const phaseObj = PHASES.find(p => p.key === startup.phase) || PHASES[1]

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-hi text-xl font-semibold">{startup.name}</h1>
          <p className="text-lo text-[13px] mt-1">{startup.description} · {startup.sector}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`badge ${phaseObj.color}`}>{PHASE_LABELS[startup.phase]}</span>
          <Link href="/hub/founder/ai" className="btn-ghost text-[13px] py-1.5 px-3">
            Analisar startup
          </Link>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="MRR"        value={`R$${startup.mrr.toLocaleString('pt-BR')}`}  context="+12% vs. mês anterior"    trend="up"      />
        <KPICard label="ARR"        value={`R$${startup.arr.toLocaleString('pt-BR')}`}  context="Projeção anualizada"       trend="neutral" />
        <KPICard label="CAC"        value={`R$${startup.cac}`}                           context="-5% vs. mês anterior"     trend="up"      />
        <KPICard label="Churn Rate" value={`${startup.churn_rate}%`}                    context="Meta: abaixo de 2%"        trend="down"    />
      </div>

      {/* AI Insight */}
      {insight && (
        <div className="card p-4 border-accent-border animate-in-up">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded bg-accent-dim border border-accent-border flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1a5 5 0 100 10A5 5 0 006 1zm0 3.5v3M6 9v.01" stroke="var(--accent)" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="text-accent text-[11px] font-semibold uppercase tracking-wide mb-1">Análise de IA — Prodigy Hub</div>
              <p className="text-mid text-[13px] leading-relaxed">{insight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Kanban */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-hi text-[15px] font-semibold">Kanban</h2>
          <Link href="/hub/founder/kanban" className="text-lo text-[12px] hover:text-mid transition-colors">
            Ver tudo →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {PHASES.map(phase => (
            <div key={phase.key} className="card">
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                <span className={`badge text-[10px] ${phase.color}`}>{phase.label}</span>
                <span className="text-lo text-[12px] font-medium">
                  {(kanban[phase.key] || []).length}
                </span>
              </div>
              {/* Cards */}
              <div className="p-3 space-y-2 min-h-[140px]">
                {(kanban[phase.key] || []).map(item => (
                  <div key={item.id} className="bg-elevated border border-line rounded-md p-3 hover:border-lo transition-colors cursor-pointer">
                    <p className="text-hi text-[12px] leading-snug mb-2.5">{item.title}</p>
                    <span className={`badge text-[10px] ${PRIORITY[item.priority]?.color || ''}`}>
                      {PRIORITY[item.priority]?.label}
                    </span>
                  </div>
                ))}
                {!(kanban[phase.key] || []).length && (
                  <div className="flex items-center justify-center h-20 border border-dashed border-line rounded-md">
                    <span className="text-lo text-[11px]">Nenhuma tarefa</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
