'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Project } from '@/types'

const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1', creator_id: 'demo', title: 'Fintrack — Gestão Financeira Inteligente',
    description: 'App de controle financeiro com IA para MEIs e autônomos', sector: 'Fintech',
    stage: 'prototype', files: [], pitch_deck_url: '', submitted_to_prodigy: false,
    created_at: '2026-04-01', updated_at: '2026-04-15',
  },
  {
    id: 'p2', creator_id: 'demo', title: 'AgroScan — Diagnóstico de Lavoura',
    description: 'Visão computacional para identificar pragas em tempo real', sector: 'Agritech',
    stage: 'concept', files: [], pitch_deck_url: '', submitted_to_prodigy: false,
    created_at: '2026-04-10', updated_at: '2026-04-10',
  },
]

const STAGE_CONFIG = {
  idea:       { label: '💡 Ideia',       color: 'bg-blue-500/15 border-blue-500/25 text-blue-400' },
  concept:    { label: '📝 Conceito',    color: 'bg-yellow-500/15 border-yellow-500/25 text-yellow-400' },
  prototype:  { label: '🔨 Protótipo',   color: 'bg-orange-500/15 border-orange-500/25 text-orange-400' },
  applying:   { label: '📤 Submetendo',  color: 'bg-green-500/15 border-green-500/25 text-green-400' },
}

export default function CreatorDashboard() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { setLoading(false); return }
      supabase.from('projects').select('*').eq('creator_id', user.id)
        .then(({ data }) => {
          if (data && data.length > 0) setProjects(data)
          setLoading(false)
        })
    })
  }, [])

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-white text-2xl font-extrabold">Meus Projetos</h1>
          <p className="text-white/50 text-sm mt-1">Gerencie suas ideias e projetos do ecossistema Prodigy</p>
        </div>
        <Link href="/hub/creator/new"
          className="bg-primary hover:bg-primary-hover text-white font-bold rounded-xl px-5 py-2.5 text-sm transition-colors">
          + Novo Projeto
        </Link>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/hub/creator/pitch-builder"
          className="bg-white/4 border border-white/10 hover:border-primary/40 rounded-2xl p-5 flex gap-4 items-center transition-all group">
          <span className="text-3xl">⚡</span>
          <div>
            <div className="text-white font-bold text-sm">Pitch AI Builder</div>
            <div className="text-white/40 text-xs mt-0.5">Gere seu deck em 60 segundos</div>
          </div>
          <span className="ml-auto text-white/20 group-hover:text-primary transition-colors">→</span>
        </Link>
        <Link href="/hub/creator/matching"
          className="bg-white/4 border border-white/10 hover:border-primary/40 rounded-2xl p-5 flex gap-4 items-center transition-all group">
          <span className="text-3xl">🤝</span>
          <div>
            <div className="text-white font-bold text-sm">Co-Founder Match</div>
            <div className="text-white/40 text-xs mt-0.5">Encontre seu parceiro ideal</div>
          </div>
          <span className="ml-auto text-white/20 group-hover:text-primary transition-colors">→</span>
        </Link>
        <Link href="/hub/creator/submit"
          className="bg-white/4 border border-white/10 hover:border-primary/40 rounded-2xl p-5 flex gap-4 items-center transition-all group">
          <span className="text-3xl">📤</span>
          <div>
            <div className="text-white font-bold text-sm">Submeter à Prodigy</div>
            <div className="text-white/40 text-xs mt-0.5">Apresente seu projeto</div>
          </div>
          <span className="ml-auto text-white/20 group-hover:text-primary transition-colors">→</span>
        </Link>
      </div>

      {/* Projects list */}
      <div>
        <h2 className="text-white font-extrabold text-lg mb-4">Projetos cadastrados</h2>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {projects.map(project => (
              <div key={project.id}
                className="bg-white/4 border border-white/10 hover:border-white/20 rounded-2xl p-5 flex items-start gap-5 transition-all cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-2xl flex-shrink-0">
                  {project.sector.includes('Fin') ? '💳' : project.sector.includes('Agr') ? '🌾' : '💡'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="text-white font-bold">{project.title}</h3>
                      <p className="text-white/50 text-sm mt-1 leading-relaxed">{project.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-xl border text-xs font-bold whitespace-nowrap ${STAGE_CONFIG[project.stage].color}`}>
                      {STAGE_CONFIG[project.stage].label}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-white/30 text-xs">📁 {project.sector}</span>
                    <span className="text-white/30 text-xs">🗓️ {new Date(project.updated_at).toLocaleDateString('pt-BR')}</span>
                    {project.submitted_to_prodigy && (
                      <span className="text-green-400 text-xs font-semibold">✓ Submetido à Prodigy</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
