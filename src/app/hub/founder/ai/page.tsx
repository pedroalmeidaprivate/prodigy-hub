'use client'
import { useState } from 'react'
import { runMaturityScan } from '@/lib/ai-mock'
import type { MaturityScanResult } from '@/types'

export default function AIMaturityScannerPage() {
  const [form, setForm] = useState({
    startup_name: '', description: '', sector: '',
    mrr: '', users: '', months_operating: '',
  })
  const [result, setResult]   = useState<MaturityScanResult | null>(null)
  const [loading, setLoading] = useState(false)

  function update(k: string, v: string) { setForm(p => ({ ...p, [k]: v })) }

  async function handleScan(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await runMaturityScan({
      startup_name: form.startup_name, description: form.description, sector: form.sector,
      mrr: Number(form.mrr) || 0, users: Number(form.users) || 0,
      months_operating: Number(form.months_operating) || 0,
    })
    setResult(res)
    setLoading(false)
  }

  const PHASE_LABELS: Record<string, string> = {
    ideacao: '💡 Ideação', mvp: '🔨 MVP', tracao: '📈 Tração', scaleup: '🚀 Scale-up'
  }
  const DIM_LABELS: Record<string, string> = {
    product: 'Produto', market: 'Mercado', team: 'Time', traction: 'Tração', financials: 'Financeiro'
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-white text-2xl font-extrabold">🧠 AI Maturity Scanner</h1>
        <p className="text-white/50 text-sm mt-1">Framework KTH — Avalie sua startup e receba um plano de ação personalizado</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleScan} className="space-y-4">
          {[
            { k:'startup_name', label:'Nome da startup *', type:'text', placeholder:'Ex: NovaTech AI' },
            { k:'description',  label:'Descrição *',       type:'text', placeholder:'O que sua startup faz em uma frase' },
            { k:'sector',       label:'Setor *',           type:'text', placeholder:'Ex: SaaS B2B, Fintech, Healthtech' },
            { k:'mrr',          label:'MRR atual (R$)',    type:'number', placeholder:'0' },
            { k:'users',        label:'Usuários ativos',   type:'number', placeholder:'0' },
            { k:'months_operating', label:'Meses de operação', type:'number', placeholder:'0' },
          ].map(f => (
            <div key={f.k} className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">{f.label}</label>
              <input type={f.type} placeholder={f.placeholder} value={form[f.k as keyof typeof form]}
                onChange={e => update(f.k, e.target.value)}
                className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/25 outline-none focus:border-primary transition-colors text-sm" />
            </div>
          ))}
          <button type="submit" disabled={loading || !form.startup_name || !form.description || !form.sector}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-colors flex items-center justify-center gap-2">
            {loading ? <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Analisando…</> : '🧠 Rodar Scanner'}
          </button>
        </form>

        {result ? (
          <div className="space-y-5 animate-slide-up">
            {/* Score */}
            <div className="bg-white/4 border border-primary/25 rounded-2xl p-6 text-center">
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Maturity Score</div>
              <div className="text-6xl font-extrabold text-primary mb-1">{result.maturity_score}</div>
              <div className="text-white/40 text-xs mb-3">de 100 — {result.benchmark_vs_portfolio}º percentil do portfólio</div>
              <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/25 rounded-xl px-4 py-2 text-sm font-bold text-white">
                {PHASE_LABELS[result.current_phase]}
              </div>
            </div>

            {/* Dimension radar */}
            <div className="bg-white/4 border border-white/10 rounded-2xl p-5">
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-4">Dimensões</div>
              {Object.entries(result.dimension_scores).map(([dim, score]) => (
                <div key={dim} className="mb-3">
                  <div className="flex justify-between text-xs text-white/60 mb-1">
                    <span>{DIM_LABELS[dim]}</span><span>{Math.round(score)}/100</span>
                  </div>
                  <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${Math.round(score)}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Strengths & Gaps */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-500/8 border border-green-500/20 rounded-2xl p-4">
                <div className="text-green-400 text-xs font-bold uppercase tracking-wider mb-3">✓ Pontos Fortes</div>
                {result.strengths.map((s, i) => <p key={i} className="text-white/65 text-xs mb-2 leading-relaxed">• {s}</p>)}
              </div>
              <div className="bg-red-500/8 border border-red-500/20 rounded-2xl p-4">
                <div className="text-red-400 text-xs font-bold uppercase tracking-wider mb-3">⚠ Gaps</div>
                {result.gaps.map((g, i) => <p key={i} className="text-white/65 text-xs mb-2 leading-relaxed">• {g}</p>)}
              </div>
            </div>

            {/* Next steps */}
            <div className="bg-primary/8 border border-primary/20 rounded-2xl p-5">
              <div className="text-primary text-xs font-bold uppercase tracking-wider mb-3">🎯 Próximos Passos</div>
              {result.next_steps.map((s, i) => (
                <div key={i} className="flex gap-2 text-sm text-white/70 mb-2">
                  <span className="text-primary font-bold flex-shrink-0">{i+1}.</span>{s}
                </div>
              ))}
              <div className="mt-3 pt-3 border-t border-primary/15 text-xs text-white/40">
                Tempo estimado para próxima fase: <span className="text-primary font-bold">{result.estimated_time_to_next_phase}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center border-2 border-dashed border-white/8 rounded-2xl h-64">
            <div className="text-center">
              <div className="text-5xl mb-3 opacity-20">🧠</div>
              <p className="text-white/25 text-sm">O diagnóstico aparecerá aqui</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
