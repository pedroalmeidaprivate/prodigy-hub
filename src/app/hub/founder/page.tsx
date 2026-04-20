'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Startup, KanbanItem } from '@/types'

// ── Mock data (used when no Supabase data exists) ──────────────────────────
const MOCK_STARTUP: Startup = {
  id: 'demo', founder_id: 'demo', name: 'NovaTech AI',
  description: 'SaaS de automação de processos com IA generativa', sector: 'SaaS / IA',
  phase: 'mvp', logo_url: '', website_url: '', mrr: 8500, arr: 102000, cac: 320, churn_rate: 3.2, created_at: '',
}
const MOCK_KANBAN: Record<string, KanbanItem[]> = {
  ideacao:  [{ id:'k1', startup_id:'demo', title:'Validar problema com 50 entrevistas', description:'', phase:'ideacao', priority:'high', order_index:0, created_at:'' }],
  mvp:      [
    { id:'k2', startup_id:'demo', title:'Lançar MVP para 100 beta users', description:'', phase:'mvp', priority:'high', order_index:0, created_at:'' },
    { id:'k3', startup_id:'demo', title:'Integrar pagamento via Stripe', description:'', phase:'mvp', priority:'medium', order_index:1, created_at:'' },
  ],
  tracao:   [{ id:'k4', startup_id:'demo', title:'Atingir R$10k MRR', description:'', phase:'tracao', priority:'high', order_index:0, created_at:'' }],
  scaleup:  [],
}

const PHASE_CONFIG = {
  ideacao:  { label:'💡 Ideação',   color:'bg-blue-500/15   border-blue-500/25   text-blue-400'  },
  mvp:      { label:'🔨 MVP',       color:'bg-yellow-500/15 border-yellow-500/25 text-yellow-400'},
  tracao:   { label:'📈 Tração',    color:'bg-green-500/15  border-green-500/25  text-green-400' },
  scaleup:  { label:'🚀 Scale-up',  color:'bg-purple-500/15 border-purple-500/25 text-purple-400'},
}

const PRIORITY_BADGE = {
  high:   'bg-red-500/15    text-red-400    border-red-500/25',
  medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
  low:    'bg-gray-500/15   text-gray-400   border-gray-500/25',
}

function KPICard({ label, value, sub, trend }: { label: string; value: string; sub: string; trend?: 'up' | 'down' | 'neutral' }) {
  const trendColor = trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-white/40'
  const trendIcon  = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'
  return (
    <div className="bg-white/4 border border-white/8 rounded-2xl p-5">
      <div className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">{label}</div>
      <div className="text-white text-2xl font-extrabold mb-1">{value}</div>
      <div className={`text-xs font-medium ${trendColor}`}>{trendIcon} {sub}</div>
    </div>
  )
}

export default function FounderDashboard() {
  const [startup, setStartup]   = useState<Startup>(MOCK_STARTUP)
  const [kanban, setKanban]     = useState(MOCK_KANBAN)
  const [loading, setLoading]   = useState(true)
  const [aiInsight, setAiInsight] = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data } = await supabase.from('startups').select('*').eq('founder_id', user.id).single()
      if (data) setStartup(data)
      const { data: items } = await supabase.from('kanban_items').select('*').eq('startup_id', data?.id || '')
      if (items && items.length > 0) {
        const grouped = { ideacao: [], mvp: [], tracao: [], scaleup: [] } as Record<string, KanbanItem[]>
        items.forEach(item => { grouped[item.phase]?.push(item) })
        setKanban(grouped)
      }
      setLoading(false)
    }
    load()
    // Simulate AI insight
    setTimeout(() => setAiInsight('Com base no MRR atual (R$8.5k) e CAC (R$320), seu LTV:CAC está em ~2.6x. Para atingir o benchmark Prodigy de 3x+ antes do scale-up, reduza o churn em 1pp ou aumente o ticket médio em 12%.'), 1200)
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-white text-2xl font-extrabold">{startup.name}</h1>
          <p className="text-white/50 text-sm mt-1">{startup.description}</p>
        </div>
        <div className={`px-4 py-2 rounded-xl border text-sm font-bold ${PHASE_CONFIG[startup.phase].color}`}>
          {PHASE_CONFIG[startup.phase].label}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="MRR"       value={`R$${startup.mrr.toLocaleString('pt-BR')}`}  sub="+12% vs. mês anterior"   trend="up"     />
        <KPICard label="ARR"       value={`R$${startup.arr.toLocaleString('pt-BR')}`}  sub="projeção anualizada"      trend="neutral"/>
        <KPICard label="CAC"       value={`R$${startup.cac}`}                           sub="-5% vs. mês anterior"     trend="up"     />
        <KPICard label="Churn Rate" value={`${startup.churn_rate}%`}                   sub="meta: &lt;2% para tração"  trend="down"   />
      </div>

      {/* AI Insight banner */}
      {aiInsight && (
        <div className="bg-primary/10 border border-primary/25 rounded-2xl p-5 flex gap-4 items-start animate-fade-in">
          <span className="text-2xl flex-shrink-0">🤖</span>
          <div>
            <div className="text-white font-bold text-sm mb-1">AI Insight — Prodigy Hub</div>
            <p className="text-white/70 text-sm leading-relaxed">{aiInsight}</p>
          </div>
        </div>
      )}

      {/* Kanban */}
      <div>
        <h2 className="text-white font-extrabold text-lg mb-4">Kanban de Tarefas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(Object.entries(PHASE_CONFIG) as [string, typeof PHASE_CONFIG['ideacao']][]).map(([phase, cfg]) => (
            <div key={phase} className="bg-white/3 border border-white/8 rounded-2xl p-4 min-h-48">
              <div className={`inline-flex items-center px-3 py-1 rounded-lg border text-xs font-bold mb-4 ${cfg.color}`}>
                {cfg.label}
              </div>
              <div className="flex flex-col gap-3">
                {(kanban[phase] || []).map(item => (
                  <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-3 hover:border-white/20 transition-colors cursor-pointer">
                    <div className="text-white text-sm font-medium leading-snug mb-2">{item.title}</div>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${PRIORITY_BADGE[item.priority]}`}>
                        {item.priority === 'high' ? 'Alta' : item.priority === 'medium' ? 'Média' : 'Baixa'}
                      </span>
                      {item.due_date && <span className="text-white/30 text-xs">{item.due_date}</span>}
                    </div>
                  </div>
                ))}
                {(kanban[phase] || []).length === 0 && (
                  <div className="text-white/20 text-xs text-center py-4 border border-dashed border-white/10 rounded-xl">
                    Nenhuma tarefa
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
