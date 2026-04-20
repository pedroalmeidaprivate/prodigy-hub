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

const STAGE_META: Record<string, { label: string; color: string }> = {
  idea:      { label: 'Ideia',      color: 'text-info    border-info/30    bg-info/8'    },
  concept:   { label: 'Conceito',   color: 'text-warning border-warning/30 bg-warning/8' },
  prototype: { label: 'Protótipo',  color: 'text-accent  border-accent-border bg-accent-dim' },
  applying:  { label: 'Submetendo', color: 'text-success border-success/30 bg-success/8' },
}

function ic(d: string) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="flex-shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function CreatorDashboard() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { setLoading(false); return }
      supabase.from('projects').select('*').eq('creator_id', user.id)
        .then(({ data }) => {
          if (data?.length) setProjects(data)
          setLoading(false)
        })
    })
  }, [])

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-hi text-xl font-semibold">Projetos</h1>
          <p className="text-lo text-[13px] mt-1">Gerencie suas ideias e acompanhe o status de submissão</p>
        </div>
        <Link href="/hub/creator/submit" className="btn-primary text-[13px] py-1.5 px-4">
          Submeter projeto
        </Link>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            href: '/hub/creator/pitch-builder',
            title: 'Pitch Builder',
            desc: 'Gere seu deck em minutos com IA',
            icon: 'M2 3h11v8H2zM5 13h5M7.5 11v2',
          },
          {
            href: '/hub/creator/matching',
            title: 'Co-Founders',
            desc: 'Encontre seu parceiro ideal',
            icon: 'M5 6a2 2 0 100-4 2 2 0 000 4zM10 6a2 2 0 100-4 2 2 0 000 4zM1.5 13c0-2 1.5-3.5 3.5-3.5h5c2 0 3.5 1.5 3.5 3.5',
          },
          {
            href: '/hub/creator/submit',
            title: 'Submeter à Prodigy',
            desc: 'Candidature seu projeto',
            icon: 'M7.5 10V2.5M4 6l3.5-3.5L11 6M2.5 13h10',
          },
        ].map(a => (
          <Link
            key={a.href}
            href={a.href}
            className="card p-4 flex items-center gap-3 hover:border-lo transition-colors group"
          >
            <div className="w-8 h-8 rounded bg-overlay border border-line flex items-center justify-center text-lo group-hover:text-mid transition-colors flex-shrink-0">
              {ic(a.icon)}
            </div>
            <div className="min-w-0">
              <div className="text-hi text-[13px] font-medium">{a.title}</div>
              <div className="text-lo text-[11px] mt-0.5">{a.desc}</div>
            </div>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" className="ml-auto text-lo group-hover:text-mid transition-colors flex-shrink-0">
              <path d="M3 6.5h7M7 3.5l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        ))}
      </div>

      {/* Projects */}
      <div className="card">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-hi text-[14px] font-semibold">Projetos cadastrados</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-5 h-5 border border-lo border-t-accent rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-10 h-10 rounded-full bg-overlay border border-line flex items-center justify-center text-lo">
              {ic('M2 2.5A.5.5 0 012.5 2h5l3 3v7.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-10zM7.5 2v3h3')}
            </div>
            <p className="text-lo text-[13px]">Nenhum projeto cadastrado ainda.</p>
            <Link href="/hub/creator/submit" className="btn-ghost text-[12px] py-1.5 px-3">
              Criar primeiro projeto
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {projects.map(project => {
              const stageMeta = STAGE_META[project.stage] || STAGE_META.concept
              return (
                <div key={project.id} className="flex items-start gap-4 px-5 py-4 hover:bg-overlay/50 transition-colors cursor-pointer">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="text-hi text-[13px] font-medium">{project.title}</p>
                        <p className="text-lo text-[12px] mt-0.5 leading-relaxed">{project.description}</p>
                      </div>
                      <span className={`badge text-[10px] flex-shrink-0 ${stageMeta.color}`}>
                        {stageMeta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2.5">
                      <span className="text-lo text-[11px]">{project.sector}</span>
                      <span className="text-lo text-[11px] font-mono">
                        Atualizado em {new Date(project.updated_at).toLocaleDateString('pt-BR')}
                      </span>
                      {project.submitted_to_prodigy && (
                        <span className="text-success text-[11px] font-semibold">Submetido</span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}
