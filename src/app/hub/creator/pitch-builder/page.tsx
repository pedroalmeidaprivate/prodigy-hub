'use client'
import { useState } from 'react'
import { buildPitchDeck } from '@/lib/ai-mock'
import type { PitchDeck } from '@/types'

const FIELDS = [
  { key: 'startup_name',    label: 'Nome da startup',              type: 'input',    placeholder: 'Ex: NovaTech AI'                               },
  { key: 'problem',         label: 'Problema que você resolve',    type: 'textarea', placeholder: 'Quem sofre, com que frequência, qual o impacto.' },
  { key: 'solution',        label: 'Sua solução',                   type: 'textarea', placeholder: 'O que é único na sua abordagem?'                },
  { key: 'market',          label: 'Mercado-alvo',                  type: 'textarea', placeholder: 'Clientes, TAM, SAM, SOM.'                       },
  { key: 'business_model',  label: 'Modelo de negócio',            type: 'textarea', placeholder: 'Como você monetiza? SaaS, marketplace, etc.'     },
  { key: 'traction',        label: 'Tração (opcional)',             type: 'textarea', placeholder: 'MRR, usuários, NPS, crescimento mês a mês.'     },
  { key: 'team',            label: 'Time fundador (opcional)',      type: 'textarea', placeholder: 'Quem são os fundadores e por que vocês?'         },
] as const

export default function PitchBuilderPage() {
  const [form, setForm] = useState({
    startup_name: '', problem: '', solution: '', market: '',
    business_model: '', traction: '', team: '',
  })
  const [deck, setDeck]          = useState<PitchDeck | null>(null)
  const [loading, setLoading]    = useState(false)
  const [activeSlide, setActive] = useState(0)

  function update(k: string, v: string) { setForm(p => ({ ...p, [k]: v })) }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.startup_name || !form.problem || !form.solution) return
    setLoading(true)
    const result = await buildPitchDeck(form)
    setDeck(result)
    setActive(0)
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-[28px] font-semibold" style={{ color: 'var(--on-surface)' }}>
          Pitch Builder
        </h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--on-surface-var)' }}>
          Preencha os campos e gere seu pitch deck estruturado com IA
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Form */}
        <form onSubmit={handleGenerate} className="space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'var(--on-surface-var)' }}
              >
                {f.label}
              </label>
              {f.type === 'input' ? (
                <input
                  type="text"
                  placeholder={f.placeholder}
                  value={form[f.key as keyof typeof form]}
                  onChange={e => update(f.key, e.target.value)}
                  className="input"
                />
              ) : (
                <textarea
                  rows={3}
                  placeholder={f.placeholder}
                  value={form[f.key as keyof typeof form]}
                  onChange={e => update(f.key, e.target.value)}
                  className="input resize-none"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading || !form.startup_name || !form.problem || !form.solution}
            className="btn-filled w-full mt-2"
            style={{ paddingTop: '12px', paddingBottom: '12px' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                />
                Gerando deck…
              </span>
            ) : 'Gerar Pitch Deck'}
          </button>
        </form>

        {/* Preview */}
        {loading ? (
          <div
            className="card flex flex-col items-center justify-center py-24 gap-4"
            style={{ border: '1px solid var(--outline-var)' }}
          >
            <div
              className="w-6 h-6 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--outline-var)', borderTopColor: 'var(--primary)' }}
            />
            <p className="text-[14px]" style={{ color: 'var(--on-surface-var)' }}>
              A IA está estruturando seu pitch…
            </p>
          </div>
        ) : deck ? (
          <div className="space-y-4 animate-in-up">

            {/* Header row */}
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold" style={{ color: 'var(--on-surface)' }}>
                {deck.startup_name}
              </h2>
              <span className="text-[13px]" style={{ color: 'var(--on-surface-var)' }}>
                {deck.slides.length} slides
              </span>
            </div>

            {/* Slide navigator — numbered pill buttons */}
            <div className="flex flex-wrap gap-2">
              {deck.slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className="w-9 h-9 rounded-full text-[12px] font-semibold transition-all"
                  style={
                    activeSlide === i
                      ? {
                          background: 'var(--secondary-container)',
                          color: 'var(--on-secondary-cont)',
                          border: '1px solid var(--outline-var)',
                        }
                      : {
                          background: 'var(--surface-cont)',
                          color: 'var(--on-surface-var)',
                          border: '1px solid var(--outline-var)',
                        }
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>

            {/* Active slide card */}
            {deck.slides[activeSlide] && (
              <div
                className="card p-6 space-y-5"
                style={{ border: '1px solid var(--outline-var)' }}
              >
                <h3 className="text-[18px] font-semibold" style={{ color: 'var(--on-surface)' }}>
                  {deck.slides[activeSlide].title}
                </h3>
                <p className="text-[14px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
                  {deck.slides[activeSlide].content}
                </p>
                <div style={{ borderTop: '1px solid var(--outline-var)', paddingTop: '16px' }}>
                  <div className="label mb-3" style={{ color: 'var(--on-surface-var)' }}>Talking points</div>
                  <ul className="space-y-2.5">
                    {deck.slides[activeSlide].talking_points.map((tp, j) => (
                      <li
                        key={j}
                        className="flex gap-2.5 text-[13px] leading-relaxed"
                        style={{ color: 'var(--on-surface-var)' }}
                      >
                        <span className="flex-shrink-0 mt-0.5" style={{ color: 'var(--primary)' }}>›</span>
                        {tp}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--outline-var)' }}>
                  <button
                    onClick={() => setActive(i => Math.max(0, i - 1))}
                    disabled={activeSlide === 0}
                    className="btn-text text-[13px] disabled:opacity-30"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setActive(i => Math.min(deck.slides.length - 1, i + 1))}
                    disabled={activeSlide === deck.slides.length - 1}
                    className="btn-text text-[13px] disabled:opacity-30"
                  >
                    Próximo
                  </button>
                </div>
              </div>
            )}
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
                <rect x="2.5" y="3.5" width="15" height="12" rx="1.5" stroke="var(--on-surface-var)" strokeWidth="1.4"/>
                <path d="M7 16v1.5M13 16v1.5M5 18h10" stroke="var(--on-surface-var)" strokeWidth="1.4" strokeLinecap="round"/>
                <path d="M7 8.5h6M7 11h4" stroke="var(--on-surface-var)" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-[14px]" style={{ color: 'var(--on-surface-var)' }}>
              O deck aparecerá aqui após a geração
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
