'use client'
import { useState } from 'react'
import { buildPitchDeck } from '@/lib/ai-mock'
import type { PitchDeck } from '@/types'

export default function PitchBuilderPage() {
  const [form, setForm] = useState({
    startup_name: '', problem: '', solution: '', market: '',
    business_model: '', traction: '', team: '',
  })
  const [deck, setDeck]       = useState<PitchDeck | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)

  function update(k: string, v: string) { setForm(p => ({ ...p, [k]: v })) }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.startup_name || !form.problem || !form.solution) return
    setLoading(true)
    const result = await buildPitchDeck(form)
    setDeck(result)
    setActiveSlide(0)
    setLoading(false)
  }

  const fields = [
    { key: 'startup_name', label: 'Nome da startup *', placeholder: 'Ex: NovaTech AI', type: 'input' },
    { key: 'problem',      label: 'O problema que você resolve *', placeholder: 'Descreva o problema com dados: quem sofre, com que frequência, qual o impacto.', type: 'textarea' },
    { key: 'solution',     label: 'Sua solução *', placeholder: 'Como você resolve esse problema? O que é único na sua abordagem?', type: 'textarea' },
    { key: 'market',       label: 'Mercado-alvo', placeholder: 'Quem são seus clientes? Qual o tamanho do mercado?', type: 'textarea' },
    { key: 'business_model', label: 'Modelo de negócio', placeholder: 'Como você ganha dinheiro? SaaS B2B a R$X/mês? Marketplace com X% de comissão?', type: 'textarea' },
    { key: 'traction',    label: 'Tração (opcional)', placeholder: 'MRR, usuários, NPS, crescimento mês a mês...', type: 'textarea' },
    { key: 'team',        label: 'Time fundador (opcional)', placeholder: 'Quem são os fundadores e por que vocês são os certos para isso?', type: 'textarea' },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-white text-2xl font-extrabold">⚡ Pitch AI Builder</h1>
        <p className="text-white/50 text-sm mt-1">Preencha os campos abaixo e gere seu pitch deck estruturado em segundos</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input form */}
        <form onSubmit={handleGenerate} className="space-y-4">
          {fields.map(f => (
            <div key={f.key} className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">{f.label}</label>
              {f.type === 'input' ? (
                <input type="text" value={form[f.key as keyof typeof form]}
                  onChange={e => update(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/25 outline-none focus:border-primary transition-colors text-sm" />
              ) : (
                <textarea rows={3} value={form[f.key as keyof typeof form]}
                  onChange={e => update(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/25 outline-none focus:border-primary transition-colors text-sm resize-none" />
              )}
            </div>
          ))}

          <button type="submit" disabled={loading || !form.startup_name || !form.problem || !form.solution}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 text-base transition-colors flex items-center justify-center gap-2">
            {loading ? (
              <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Gerando deck…</>
            ) : (
              '⚡ Gerar Pitch Deck'
            )}
          </button>
        </form>

        {/* Deck preview */}
        <div>
          {!deck && !loading && (
            <div className="h-full flex items-center justify-center border-2 border-dashed border-white/10 rounded-2xl text-center p-12">
              <div>
                <div className="text-5xl mb-4 opacity-30">📊</div>
                <p className="text-white/30 text-sm">Seu deck aparecerá aqui após a geração</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center border border-white/10 rounded-2xl p-12 gap-4">
              <div className="w-12 h-12 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
              <div className="text-white/60 text-sm">A IA está estruturando seu pitch…</div>
              <div className="text-white/30 text-xs">Geralmente leva menos de 60 segundos</div>
            </div>
          )}

          {deck && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-white font-bold">{deck.startup_name} — Pitch Deck</h2>
                <span className="text-white/30 text-xs">{deck.slides.length} slides</span>
              </div>

              {/* Slide nav */}
              <div className="flex flex-wrap gap-2">
                {deck.slides.map((s, i) => (
                  <button key={i} onClick={() => setActiveSlide(i)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      activeSlide === i ? 'bg-primary text-white' : 'bg-white/8 text-white/50 hover:bg-white/15'
                    }`}>
                    {i + 1}
                  </button>
                ))}
              </div>

              {/* Active slide */}
              {deck.slides[activeSlide] && (
                <div className="bg-white/5 border border-white/12 rounded-2xl p-6 space-y-4 animate-slide-up">
                  <h3 className="text-white text-xl font-extrabold">{deck.slides[activeSlide].title}</h3>
                  <p className="text-white/70 text-sm leading-relaxed">{deck.slides[activeSlide].content}</p>
                  <div className="border-t border-white/8 pt-4">
                    <div className="text-white/40 text-xs font-bold uppercase tracking-wider mb-3">Talking Points</div>
                    <ul className="space-y-2">
                      {deck.slides[activeSlide].talking_points.map((tp, j) => (
                        <li key={j} className="flex gap-2 text-sm text-white/65">
                          <span className="text-primary mt-0.5 flex-shrink-0">›</span>
                          {tp}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex justify-between">
                    <button onClick={() => setActiveSlide(i => Math.max(0, i - 1))} disabled={activeSlide === 0}
                      className="text-white/40 hover:text-white disabled:opacity-20 text-sm transition-colors">← Anterior</button>
                    <button onClick={() => setActiveSlide(i => Math.min(deck.slides.length - 1, i + 1))} disabled={activeSlide === deck.slides.length - 1}
                      className="text-white/40 hover:text-white disabled:opacity-20 text-sm transition-colors">Próximo →</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
