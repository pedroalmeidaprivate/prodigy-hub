'use client'
import { useState } from 'react'
import { runMaturityScan } from '@/lib/ai-mock'
import type { MaturityScanResult } from '@/types'

const FIELDS = [
  { k: 'startup_name',     label: 'Nome da startup',   type: 'text',   placeholder: 'Ex: NovaTech AI'                   },
  { k: 'description',      label: 'Descrição',          type: 'text',   placeholder: 'O que sua startup faz em uma frase' },
  { k: 'sector',           label: 'Setor',              type: 'text',   placeholder: 'Ex: SaaS B2B, Fintech, Healthtech'  },
  { k: 'mrr',              label: 'MRR atual (R$)',     type: 'number', placeholder: '0'                                  },
  { k: 'users',            label: 'Usuários ativos',    type: 'number', placeholder: '0'                                  },
  { k: 'months_operating', label: 'Meses de operação',  type: 'number', placeholder: '0'                                  },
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
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-[28px] font-semibold" style={{ color: 'var(--on-surface)' }}>
          AI Scanner
        </h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--on-surface-var)' }}>
          Framework KTH — diagnóstico de maturidade com plano de ação personalizado
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Form */}
        <form onSubmit={handleScan} className="space-y-4">
          {FIELDS.map(f => (
            <div key={f.k}>
              <label
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'var(--on-surface-var)' }}
              >
                {f.label}
              </label>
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
            className="btn-filled w-full mt-2"
            style={{ paddingTop: '12px', paddingBottom: '12px' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                />
                Analisando…
              </span>
            ) : 'Rodar Scanner'}
          </button>
        </form>

        {/* Results */}
        {result ? (
          <div className="space-y-4 animate-in-up">

            {/* Score card */}
            <div
              className="card p-8 text-center"
              style={{ border: '1px solid var(--outline-var)' }}
            >
              <div className="label mb-3" style={{ color: 'var(--on-surface-var)' }}>
                Maturity Score
              </div>
              <div
                className="text-[64px] font-semibold tracking-tight leading-none"
                style={{ color: 'var(--primary)' }}
              >
                {result.maturity_score}
              </div>
              <div className="text-[13px] mt-2 mb-5" style={{ color: 'var(--on-surface-var)' }}>
                de 100 · {result.benchmark_vs_portfolio}º percentil
              </div>
              <span
                className="badge text-[12px] font-semibold px-3 py-1"
                style={{
                  background: 'color-mix(in srgb, var(--primary-container) 20%, transparent)',
                  color: 'var(--primary)',
                  border: '1px solid color-mix(in srgb, var(--primary) 30%, transparent)',
                }}
              >
                {PHASE_LABELS[result.current_phase] || result.current_phase}
              </span>
            </div>

            {/* Dimensions */}
            <div className="card p-6" style={{ border: '1px solid var(--outline-var)' }}>
              <div className="label mb-5" style={{ color: 'var(--on-surface-var)' }}>Dimensões</div>
              <div className="space-y-4">
                {Object.entries(result.dimension_scores).map(([dim, score]) => (
                  <div key={dim}>
                    <div
                      className="flex justify-between text-[13px] mb-2"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      <span>{DIM_LABELS[dim] || dim}</span>
                      <span className="font-mono" style={{ color: 'var(--on-surface)' }}>
                        {Math.round(score)}/100
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: 'var(--surface-high)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.round(score)}%`, background: 'var(--primary)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths + Gaps */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="card p-5"
                style={{
                  border: '1px solid color-mix(in srgb, var(--success) 25%, transparent)',
                }}
              >
                <div
                  className="label mb-3"
                  style={{ color: 'var(--success)' }}
                >
                  Pontos fortes
                </div>
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li
                      key={i}
                      className="text-[12px] leading-relaxed flex gap-2"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      <span style={{ color: 'var(--success)' }} className="flex-shrink-0 mt-0.5">·</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className="card p-5"
                style={{
                  border: '1px solid color-mix(in srgb, var(--error) 25%, transparent)',
                }}
              >
                <div
                  className="label mb-3"
                  style={{ color: 'var(--error)' }}
                >
                  Gaps
                </div>
                <ul className="space-y-2">
                  {result.gaps.map((g, i) => (
                    <li
                      key={i}
                      className="text-[12px] leading-relaxed flex gap-2"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      <span style={{ color: 'var(--error)' }} className="flex-shrink-0 mt-0.5">·</span>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Next steps */}
            <div
              className="card p-6"
              style={{
                border: '1px solid color-mix(in srgb, var(--primary) 20%, transparent)',
              }}
            >
              <div className="label mb-4" style={{ color: 'var(--primary)' }}>Próximos passos</div>
              <ol className="space-y-3">
                {result.next_steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-[13px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
                    <span
                      className="font-semibold font-mono text-[12px] mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px]"
                      style={{
                        background: 'color-mix(in srgb, var(--primary-container) 20%, transparent)',
                        color: 'var(--primary)',
                      }}
                    >
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              <div
                className="mt-5 pt-5 text-[13px]"
                style={{
                  borderTop: '1px solid var(--outline-var)',
                  color: 'var(--on-surface-var)',
                }}
              >
                Tempo estimado para próxima fase:{' '}
                <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                  {result.estimated_time_to_next_phase}
                </span>
              </div>
            </div>

          </div>
        ) : (
          <div
            className="card flex flex-col items-center justify-center py-24 gap-4"
            style={{ border: '1px dashed var(--outline-var)' }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'var(--surface-high)', border: '1px solid var(--outline-var)' }}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="7.5" stroke="var(--on-surface-var)" strokeWidth="1.4"/>
                <path d="M10 7v4.5M10 13.5v.01" stroke="var(--on-surface-var)" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-[14px]" style={{ color: 'var(--on-surface-var)' }}>
              O diagnóstico aparecerá aqui
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
