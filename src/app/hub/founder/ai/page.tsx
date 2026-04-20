'use client'
import { useState } from 'react'
import { runMaturityScan } from '@/lib/ai-mock'
import type { MaturityScanResult } from '@/types'

const FIELDS = [
  { k: 'startup_name',     label: 'Nome da startup',   type: 'text',   placeholder: 'Ex: NovaTech AI'                  },
  { k: 'description',      label: 'Descrição',          type: 'text',   placeholder: 'O que sua startup faz em uma frase' },
  { k: 'sector',           label: 'Setor',              type: 'text',   placeholder: 'Ex: SaaS B2B, Fintech, Healthtech' },
  { k: 'mrr',              label: 'MRR atual (R$)',     type: 'number', placeholder: '0'                                 },
  { k: 'users',            label: 'Usuários ativos',    type: 'number', placeholder: '0'                                 },
  { k: 'months_operating', label: 'Meses de operação',  type: 'number', placeholder: '0'                                 },
] as const

const PHASE_LABELS: Record<string, string> = {
  ideacao: 'Ideação', mvp: 'MVP', tracao: 'Tração', scaleup: 'Scale-up',
}

const DIM_LABELS: Record<string, string> = {
  product: 'Produto', market: 'Mercado', team: 'Time', traction: 'Tração', financials: 'Financeiro',
}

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

  const canSubmit = form.startup_name && form.description && form.sector

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-hi text-xl font-semibold">AI Scanner</h1>
        <p className="text-lo text-[13px] mt-1">Framework KTH — diagnóstico de maturidade com plano de ação personalizado</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Form */}
        <form onSubmit={handleScan} className="space-y-4">
          {FIELDS.map(f => (
            <div key={f.k}>
              <label className="block text-[12px] font-medium text-mid mb-1.5">{f.label}</label>
              <input
                type={f.type}
                placeholder={f.placeholder}
                value={form[f.k as keyof typeof form]}
                onChange={e => update(f.k, e.target.value)}
                className="input"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="btn-primary w-full py-2.5 mt-2"
          >
            {loading
              ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" />Analisando…</>
              : 'Rodar Scanner'}
          </button>
        </form>

        {/* Results */}
        {result ? (
          <div className="space-y-4 animate-in-up">

            {/* Score card */}
            <div className="card p-6 text-center border-accent-border">
              <div className="label mb-3">Maturity Score</div>
              <div className="text-accent text-6xl font-semibold tracking-tight">{result.maturity_score}</div>
              <div className="text-lo text-[12px] mt-1 mb-4">de 100 · {result.benchmark_vs_portfolio}º percentil</div>
              <span className="badge text-[11px] text-accent border-accent-border bg-accent-dim">
                {PHASE_LABELS[result.current_phase] || result.current_phase}
              </span>
            </div>

            {/* Dimensions */}
            <div className="card p-5">
              <div className="label mb-4">Dimensões</div>
              <div className="space-y-3">
                {Object.entries(result.dimension_scores).map(([dim, score]) => (
                  <div key={dim}>
                    <div className="flex justify-between text-[12px] text-mid mb-1.5">
                      <span>{DIM_LABELS[dim] || dim}</span>
                      <span className="font-mono">{Math.round(score)}/100</span>
                    </div>
                    <div className="h-1.5 bg-overlay rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all duration-700"
                        style={{ width: `${Math.round(score)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths + Gaps */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card p-4 border-success/25">
                <div className="label text-success mb-3">Pontos fortes</div>
                <ul className="space-y-1.5">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-mid text-[12px] leading-relaxed flex gap-1.5">
                      <span className="text-success mt-0.5">·</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-4 border-danger/25">
                <div className="label text-danger mb-3">Gaps</div>
                <ul className="space-y-1.5">
                  {result.gaps.map((g, i) => (
                    <li key={i} className="text-mid text-[12px] leading-relaxed flex gap-1.5">
                      <span className="text-danger mt-0.5">·</span>{g}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Next steps */}
            <div className="card p-5 border-accent-border">
              <div className="label text-accent mb-3">Próximos passos</div>
              <ol className="space-y-2">
                {result.next_steps.map((s, i) => (
                  <li key={i} className="flex gap-2.5 text-mid text-[13px] leading-relaxed">
                    <span className="text-accent font-semibold flex-shrink-0 font-mono text-[12px] mt-0.5">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ol>
              <div className="mt-4 pt-4 border-t border-line text-[12px] text-lo">
                Tempo estimado para próxima fase:{' '}
                <span className="text-accent font-semibold">{result.estimated_time_to_next_phase}</span>
              </div>
            </div>

          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center py-20 gap-3 border-dashed">
            <div className="w-10 h-10 rounded-full bg-overlay border border-line flex items-center justify-center text-lo">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M9 6v4M9 12v.01" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-lo text-[13px]">O diagnóstico aparecerá aqui</p>
          </div>
        )}

      </div>
    </div>
  )
}
