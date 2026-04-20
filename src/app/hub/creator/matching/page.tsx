'use client'
import { useState } from 'react'
import { findCoFounders } from '@/lib/ai-mock'
import type { CoFounderCandidate } from '@/types'

const SKILL_OPTIONS = [
  'Frontend', 'Backend', 'Mobile', 'DevOps', 'IA / ML',
  'Growth Marketing', 'Vendas B2B', 'Produto', 'UX / UI',
  'Finanças / CFO', 'Jurídico', 'Operações', 'Agronegócio', 'Saúde',
]

const SECTOR_OPTIONS = ['SaaS', 'Fintech', 'Agritech', 'Healthtech', 'EdTech', 'Proptech', 'Govtech', 'B2B Geral']

function toggle(arr: string[], item: string): string[] {
  return arr.includes(item) ? arr.filter(s => s !== item) : [...arr, item]
}

function SkillPicker({
  label, selected, onChange, accent = false,
}: { label: string; selected: string[]; onChange: (s: string[]) => void; accent?: boolean }) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-mid mb-2">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {SKILL_OPTIONS.map(s => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(toggle(selected, s))}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
              selected.includes(s)
                ? accent
                  ? 'border-info/40 bg-info/10 text-info'
                  : 'border-accent-border bg-accent-dim text-accent'
                : 'border-line bg-elevated text-lo hover:border-lo hover:text-mid'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function CoFounderMatchingPage() {
  const [userSkills, setUserSkills] = useState<string[]>([])
  const [seekingSkills, setSeeking] = useState<string[]>([])
  const [sector, setSector]         = useState('')
  const [stage, setStage]           = useState('')
  const [candidates, setCandidates] = useState<CoFounderCandidate[]>([])
  const [loading, setLoading]       = useState(false)
  const [searched, setSearched]     = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!sector) return
    setLoading(true)
    const result = await findCoFounders({
      user_skills: userSkills, seeking_skills: seekingSkills,
      sector, location: 'Brasília, DF', stage,
    })
    setCandidates(result)
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-hi text-xl font-semibold">Co-Founders</h1>
        <p className="text-lo text-[13px] mt-1">Algoritmo semântico de compatibilidade — Brasília/DF e região</p>
      </div>

      {/* Filter form */}
      <form onSubmit={handleSearch} className="card p-5 space-y-5">
        <SkillPicker label="Suas habilidades"                      selected={userSkills}    onChange={setUserSkills} />
        <SkillPicker label="O que você busca em um co-founder"     selected={seekingSkills} onChange={setSeeking}    accent />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-medium text-mid mb-1.5">Setor</label>
            <select
              value={sector}
              onChange={e => setSector(e.target.value)}
              required
              className="input appearance-none"
            >
              <option value="">Selecione…</option>
              {SECTOR_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-mid mb-1.5">Estágio do projeto</label>
            <select
              value={stage}
              onChange={e => setStage(e.target.value)}
              className="input appearance-none"
            >
              <option value="">Qualquer</option>
              <option value="idea">Ideia</option>
              <option value="mvp">MVP</option>
              <option value="tracao">Tração</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !sector}
          className="btn-primary w-full py-2.5"
        >
          {loading
            ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" />Buscando…</>
            : 'Buscar Co-Founders'}
        </button>
      </form>

      {/* Results */}
      {searched && (
        <div className="space-y-4 animate-in-up">
          <h2 className="text-hi text-[14px] font-semibold">
            {candidates.length > 0
              ? `${candidates.length} match${candidates.length > 1 ? 'es' : ''} encontrado${candidates.length > 1 ? 's' : ''}`
              : 'Nenhum match no momento'}
          </h2>

          {candidates.map(c => (
            <div key={c.profile_id} className="card p-5 hover:border-lo transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-[13px] font-bold text-accent flex-shrink-0">
                  {c.full_name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-hi text-[13px] font-medium">{c.full_name}</p>
                      <p className="text-lo text-[11px] mt-0.5">{c.location} · {c.experience_years} anos de experiência</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-accent text-xl font-semibold">{c.compatibility_score}%</div>
                      <div className="text-lo text-[10px]">compatível</div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {c.skills.slice(0, 5).map(s => (
                      <span key={s} className="px-2 py-0.5 rounded bg-overlay border border-line text-lo text-[10px]">{s}</span>
                    ))}
                  </div>

                  {/* Match reasons */}
                  <ul className="mt-3 space-y-1">
                    {c.match_reasons.map((r, i) => (
                      <li key={i} className="flex gap-2 text-mid text-[12px]">
                        <span className="text-success flex-shrink-0">·</span>{r}
                      </li>
                    ))}
                  </ul>

                  <button className="mt-4 btn-ghost text-[12px] py-1.5 px-3">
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
