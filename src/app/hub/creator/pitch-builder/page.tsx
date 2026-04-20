'use client'
import { useState } from 'react'
import { buildPitchDeck } from '@/lib/ai-mock'
import type { PitchDeck } from '@/types'

const FIELDS = [
  { key: 'startup_name',    label: 'Nome da startup',              type: 'input',    placeholder: 'Ex: NovaTech AI'                              },
  { key: 'problem',         label: 'Problema que você resolve',    type: 'textarea', placeholder: 'Quem sofre, com que frequência, qual o impacto.' },
  { key: 'solution',        label: 'Sua solução',                   type: 'textarea', placeholder: 'O que é único na sua abordagem?'               },
  { key: 'market',          label: 'Mercado-alvo',                  type: 'textarea', placeholder: 'Clientes, TAM, SAM, SOM.'                      },
  { key: 'business_model',  label: 'Modelo de negócio',            type: 'textarea', placeholder: 'Como você monetiza? SaaS, marketplace, etc.'    },
  { key: 'traction',        label: 'Tração (opcional)',             type: 'textarea', placeholder: 'MRR, usuários, NPS, crescimento mês a mês.'    },
  { key: 'team',            label: 'Time fundador (opcional)',      type: 'textarea', placeholder: 'Quem são os fundadores e por que vocês?'        },
] as const

export default function PitchBuilderPage() {
  const [form, setForm] = useState({
    startup_name: '', problem: '', solution: '', market: '',
    business_model: '', traction: '', team: '',
  })
  const [deck, setDeck]           = useState<PitchDeck | null>(null)
  const [loading, setLoading]     = useState(false)
  const [activeSlide, setActive]  = useState(0)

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
    <div className="max-w-6xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-hi text-xl font-semibold">Pitch Builder</h1>
        <p className="text-lo text-[13px] mt-1">Preencha os campos e gere seu pitch deck estruturado com IA</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Form */}
        <form onSubmit={handleGenerate} className="space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="block text-[12px] font-medium text-mid mb-1.5">{f.label}</label>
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
            className="btn-primary w-full py-2.5 mt-2"
          >
            {loading
              ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" />Gerando deck…</>
              : 'Gerar Pitch Deck'}
          </button>
        </form>

        {/* Preview */}
        {loading ? (
          <div className="card flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-5 h-5 border border-lo border-t-accent rounded-full animate-spin" />
            <p className="text-lo text-[13px]">A IA está estruturando seu pitch…</p>
          </div>
        ) : deck ? (
          <div className="space-y-4 animate-in-up">

            {/* Slide nav */}
            <div className="flex items-center justify-between">
              <h2 className="text-hi text-[14px] font-semibold">{deck.startup_name}</h2>
              <span className="text-lo text-[12px]">{deck.slides.length} slides</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {deck.slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`w-7 h-7 rounded text-[11px] font-semibold transition-colors ${
                    activeSlide === i
                      ? 'bg-accent text-white'
                      : 'bg-overlay text-mid hover:text-hi'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            {/* Active slide */}
            {deck.slides[activeSlide] && (
              <div className="card p-5 border-line space-y-4">
                <h3 className="text-hi text-[16px] font-semibold">{deck.slides[activeSlide].title}</h3>
                <p className="text-mid text-[13px] leading-relaxed">{deck.slides[activeSlide].content}</p>
                <div className="border-t border-line pt-4">
                  <div className="label mb-3">Talking points</div>
                  <ul className="space-y-2">
                    {deck.slides[activeSlide].talking_points.map((tp, j) => (
                      <li key={j} className="flex gap-2 text-mid text-[13px] leading-relaxed">
                        <span className="text-accent mt-0.5 flex-shrink-0">›</span>
                        {tp}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setActive(i => Math.max(0, i - 1))}
                    disabled={activeSlide === 0}
                    className="text-lo hover:text-mid disabled:opacity-30 text-[12px] transition-colors"
                  >
                    ← Anterior
                  </button>
                  <button
                    onClick={() => setActive(i => Math.min(deck.slides.length - 1, i + 1))}
                    disabled={activeSlide === deck.slides.length - 1}
                    className="text-lo hover:text-mid disabled:opacity-30 text-[12px] transition-colors"
                  >
                    Próximo →
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center py-20 gap-3 border-dashed">
            <div className="w-10 h-10 rounded-full bg-overlay border border-line flex items-center justify-center text-lo">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="3" width="14" height="11" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M6 14v1.5M12 14v1.5M4.5 16.5h9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                <path d="M6 7.5h6M6 10h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-lo text-[13px]">O deck aparecerá aqui após a geração</p>
          </div>
        )}

      </div>
    </div>
  )
}
