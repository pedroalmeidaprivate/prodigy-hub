'use client'
import { useState } from 'react'
import { findCoFounders } from '@/lib/ai-mock'
import type { CoFounderCandidate } from '@/types'

const SKILL_OPTIONS = ['Frontend', 'Backend', 'Mobile', 'DevOps', 'IA/ML', 'Growth Marketing', 'Vendas B2B', 'Produto', 'UX/UI', 'Finanças/CFO', 'Jurídico', 'Operações', 'Agronegócio', 'Saúde']
const SECTOR_OPTIONS = ['SaaS', 'Fintech', 'Agritech', 'Healthtech', 'EdTech', 'Proptech', 'Govtech', 'B2B Geral']

export default function CoFounderMatchingPage() {
  const [userSkills, setUserSkills]     = useState<string[]>([])
  const [seekingSkills, setSeeking]     = useState<string[]>([])
  const [sector, setSector]             = useState('')
  const [stage, setStage]               = useState('')
  const [candidates, setCandidates]     = useState<CoFounderCandidate[]>([])
  const [loading, setLoading]           = useState(false)
  const [searched, setSearched]         = useState(false)

  function toggleSkill(arr: string[], setArr: (a: string[]) => void, skill: string) {
    setArr(arr.includes(skill) ? arr.filter(s => s !== skill) : [...arr, skill])
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!sector) return
    setLoading(true)
    const result = await findCoFounders({ user_skills: userSkills, seeking_skills: seekingSkills, sector, location: 'Brasília, DF', stage })
    setCandidates(result)
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-white text-2xl font-extrabold">🤝 Co-Founder Matching</h1>
        <p className="text-white/50 text-sm mt-1">Algoritmo semântico de compatibilidade — Brasília/DF e região</p>
      </div>

      <form onSubmit={handleSearch} className="bg-white/4 border border-white/10 rounded-2xl p-6 space-y-5">
        <div>
          <label className="text-white/70 text-sm font-medium block mb-3">Suas habilidades</label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(s => (
              <button key={s} type="button" onClick={() => toggleSkill(userSkills, setUserSkills, s)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                  userSkills.includes(s) ? 'bg-primary/20 border-primary/40 text-white' : 'bg-white/6 border-white/15 text-white/50 hover:border-white/30'
                }`}>{s}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-white/70 text-sm font-medium block mb-3">O que você busca em um co-founder</label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(s => (
              <button key={s} type="button" onClick={() => toggleSkill(seekingSkills, setSeeking, s)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                  seekingSkills.includes(s) ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'bg-white/6 border-white/15 text-white/50 hover:border-white/30'
                }`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-white/70 text-sm font-medium">Setor *</label>
            <select value={sector} onChange={e => setSector(e.target.value)} required
              className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-primary text-sm appearance-none">
              <option value="">Selecione…</option>
              {SECTOR_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-white/70 text-sm font-medium">Estágio do projeto</label>
            <select value={stage} onChange={e => setStage(e.target.value)}
              className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-primary text-sm appearance-none">
              <option value="">Qualquer</option>
              <option value="idea">Ideia</option>
              <option value="mvp">MVP</option>
              <option value="tracao">Tração</option>
            </select>
          </div>
        </div>

        <button type="submit" disabled={loading || !sector}
          className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-3.5 transition-colors flex items-center justify-center gap-2">
          {loading ? <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Buscando…</> : '🔍 Buscar Co-Founders'}
        </button>
      </form>

      {searched && (
        <div className="space-y-4">
          <h2 className="text-white font-extrabold text-lg">
            {candidates.length > 0 ? `${candidates.length} matches encontrados` : 'Nenhum match no momento'}
          </h2>
          {candidates.map(c => (
            <div key={c.profile_id} className="bg-white/4 border border-white/10 hover:border-primary/30 rounded-2xl p-5 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-xl font-bold text-primary flex-shrink-0">
                  {c.full_name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="text-white font-bold">{c.full_name}</h3>
                      <p className="text-white/40 text-xs mt-0.5">{c.location} · {c.experience_years} anos de experiência</p>
                    </div>
                    <div className="text-right">
                      <div className="text-primary text-2xl font-extrabold">{c.compatibility_score}%</div>
                      <div className="text-white/30 text-xs">compatível</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {c.skills.slice(0,5).map(s => (
                      <span key={s} className="bg-white/8 text-white/60 text-xs px-2 py-0.5 rounded-lg">{s}</span>
                    ))}
                  </div>
                  <div className="mt-3 space-y-1">
                    {c.match_reasons.map((r, i) => (
                      <div key={i} className="flex gap-2 text-xs text-white/55">
                        <span className="text-primary">✓</span> {r}
                      </div>
                    ))}
                  </div>
                  <button className="mt-4 bg-primary/15 hover:bg-primary/25 border border-primary/25 text-primary text-sm font-bold rounded-xl px-4 py-2 transition-colors">
                    Enviar solicitação de conexão →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
