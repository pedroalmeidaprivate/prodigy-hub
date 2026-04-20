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
  label, selected, onChange, secondary = false,
}: { label: string; selected: string[]; onChange: (s: string[]) => void; secondary?: boolean }) {
  return (
    <div>
      <label
        className="block text-[13px] font-medium mb-2"
        style={{ color: 'var(--on-surface-var)' }}
      >
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {SKILL_OPTIONS.map(s => {
          const active = selected.includes(s)
          return (
            <button
              key={s}
              type="button"
              onClick={() => onChange(toggle(selected, s))}
              className={active ? 'chip-selected' : 'chip'}
              style={active && secondary ? {
                background: 'color-mix(in srgb, var(--info) 15%, transparent)',
                color: 'var(--info)',
                border: '1px solid color-mix(in srgb, var(--info) 35%, transparent)',
              } : undefined}
            >
              {s}
            </button>
          )
        })}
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
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-[28px] font-semibold" style={{ color: 'var(--on-surface)' }}>
          Co-Founders
        </h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--on-surface-var)' }}>
          Algoritmo semântico de compatibilidade — Brasília/DF e região
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="card p-6 space-y-6">
        <SkillPicker
          label="Suas habilidades"
          selected={userSkills}
          onChange={setUserSkills}
        />
        <SkillPicker
          label="O que você busca em um co-founder"
          selected={seekingSkills}
          onChange={setSeeking}
          secondary
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              className="block text-[13px] font-medium mb-2"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Setor
            </label>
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
            <label
              className="block text-[13px] font-medium mb-2"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Estágio do projeto
            </label>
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
          className="btn-filled w-full"
          style={{ paddingTop: '12px', paddingBottom: '12px' }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span
                className="w-4 h-4 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
              />
              Buscando…
            </span>
          ) : 'Buscar Co-Founders'}
        </button>
      </form>

      {/* Results */}
      {searched && (
        <div className="space-y-4 animate-in-up">
          <h2 className="text-[16px] font-semibold" style={{ color: 'var(--on-surface)' }}>
            {candidates.length > 0
              ? `${candidates.length} match${candidates.length > 1 ? 'es' : ''} encontrado${candidates.length > 1 ? 's' : ''}`
              : 'Nenhum match no momento'}
          </h2>

          {candidates.map(c => (
            <div
              key={c.profile_id}
              className="card p-6 transition-colors"
              style={{
                border: '1px solid var(--outline-var)',
                background: 'var(--surface-cont)',
              }}
            >
              <div className="flex items-start gap-5">
                {/* Initials avatar */}
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[15px] font-bold flex-shrink-0"
                  style={{
                    background: 'color-mix(in srgb, var(--primary) 15%, var(--surface))',
                    border: '1px solid color-mix(in srgb, var(--primary) 25%, transparent)',
                    color: 'var(--primary)',
                  }}
                >
                  {c.full_name[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <p className="text-[15px] font-medium" style={{ color: 'var(--on-surface)' }}>
                        {c.full_name}
                      </p>
                      <p className="text-[13px] mt-0.5" style={{ color: 'var(--on-surface-var)' }}>
                        {c.location} · {c.experience_years} anos de experiência
                      </p>
                    </div>
                    {/* Compatibility score */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-[24px] font-semibold leading-none" style={{ color: 'var(--primary)' }}>
                        {c.compatibility_score}%
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: 'var(--on-surface-var)' }}>compatível</div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {c.skills.slice(0, 5).map(s => (
                      <span key={s} className="chip">{s}</span>
                    ))}
                  </div>

                  {/* Match reasons */}
                  <ul className="mt-4 space-y-1.5">
                    {c.match_reasons.map((r, i) => (
                      <li key={i} className="flex gap-2.5 text-[13px]" style={{ color: 'var(--on-surface-var)' }}>
                        <span style={{ color: 'var(--success)' }} className="flex-shrink-0">·</span>
                        {r}
                      </li>
                    ))}
                  </ul>

                  <button className="btn-outlined mt-5 text-[13px]" style={{ paddingTop: '8px', paddingBottom: '8px', paddingLeft: '16px', paddingRight: '16px' }}>
                    Enviar solicitação de conexão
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
