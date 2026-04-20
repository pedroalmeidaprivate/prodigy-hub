'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Project } from '@/types'

const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1', creator_id: 'demo', title: 'Fintrack — Gestao Financeira Inteligente',
    description: 'App de controle financeiro com IA para MEIs e autonomos', sector: 'Fintech',
    stage: 'prototype', files: [], pitch_deck_url: '', submitted_to_prodigy: false,
    created_at: '2026-04-01', updated_at: '2026-04-15',
  },
  {
    id: 'p2', creator_id: 'demo', title: 'AgroScan — Diagnostico de Lavoura',
    description: 'Visao computacional para identificar pragas em tempo real', sector: 'Agritech',
    stage: 'concept', files: [], pitch_deck_url: '', submitted_to_prodigy: false,
    created_at: '2026-04-10', updated_at: '2026-04-10',
  },
]

const STAGE_META: Record<string, { label: string; style: React.CSSProperties }> = {
  idea:      {
    label: 'Ideia',
    style: { color: 'var(--info)', backgroundColor: 'color-mix(in srgb, var(--info) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--info) 30%, transparent)' },
  },
  concept:   {
    label: 'Conceito',
    style: { color: 'var(--warning)', backgroundColor: 'color-mix(in srgb, var(--warning) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--warning) 30%, transparent)' },
  },
  prototype: {
    label: 'Prototipo',
    style: { color: 'var(--primary)', backgroundColor: 'var(--primary-container)', border: '1px solid color-mix(in srgb, var(--primary) 30%, transparent)' },
  },
  applying:  {
    label: 'Submetendo',
    style: { color: 'var(--success)', backgroundColor: 'color-mix(in srgb, var(--success) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)' },
  },
}

function ic(d: string) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

const QUICK_ACTIONS = [
  {
    href: '/hub/creator/pitch-builder',
    title: 'Pitch Builder',
    desc: 'Gere seu deck em minutos com IA',
    icon: 'M2 3h12v8H2zM5 13h6M8 11v2',
  },
  {
    href: '/hub/creator/matching',
    title: 'Co-Founders',
    desc: 'Encontre seu parceiro ideal',
    icon: 'M5.5 6a2 2 0 100-4 2 2 0 000 4zM10.5 6a2 2 0 100-4 2 2 0 000 4zM2 13c0-2 1.6-3.5 3.5-3.5h5c2 0 3.5 1.5 3.5 3.5',
  },
  {
    href: '/hub/creator/submit',
    title: 'Submeter a Prodigy',
    desc: 'Candidate seu projeto ao programa',
    icon: 'M8 10V3M4.5 6.5L8 3l3.5 3.5M2.5 13h11',
  },
]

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
    <div
      className="min-h-screen p-8 animate-fade-in"
      style={{ backgroundColor: 'var(--surface-dim)' }}
    >
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="text-[28px] font-semibold leading-tight"
              style={{ color: 'var(--on-surface)' }}
            >
              Projetos
            </h1>
            <p
              className="text-[15px] mt-1"
              style={{ color: 'var(--on-surface-var)' }}
            >
              Gerencie suas ideias e acompanhe o status de submissao
            </p>
          </div>
          <Link href="/hub/creator/submit" className="btn-filled px-6 py-2.5 text-[14px]">
            Submeter projeto
          </Link>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map(a => (
            <Link
              key={a.href}
              href={a.href}
              className="card-outlined p-5 flex items-center gap-4 group transition-colors"
              style={{ textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--surface-high)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
                style={{
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--on-primary-cont)',
                }}
              >
                {ic(a.icon)}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--on-surface)' }}
                >
                  {a.title}
                </div>
                <div
                  className="text-[13px] mt-0.5"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  {a.desc}
                </div>
              </div>
              <svg
                width="14" height="14" viewBox="0 0 14 14" fill="none"
                className="flex-shrink-0 ml-auto"
                style={{ color: 'var(--on-surface-var)' }}
              >
                <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          ))}
        </div>

        {/* Projects list */}
        <div className="card overflow-hidden">
          <div
            className="px-6 py-4"
            style={{ borderBottom: '1px solid var(--outline-var)' }}
          >
            <h2
              className="text-[15px] font-semibold"
              style={{ color: 'var(--on-surface)' }}
            >
              Projetos cadastrados
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div
                className="w-5 h-5 rounded-full animate-spin"
                style={{ border: '2px solid var(--outline-var)', borderTopColor: 'var(--primary)' }}
              />
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--surface-high)',
                  border: '1px solid var(--outline-var)',
                  color: 'var(--on-surface-var)',
                }}
              >
                {ic('M2 2.5A.5.5 0 012.5 2h5l3.5 3.5v8a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-11zM7.5 2v3.5h3.5')}
              </div>
              <p
                className="text-[14px]"
                style={{ color: 'var(--on-surface-var)' }}
              >
                Nenhum projeto cadastrado ainda.
              </p>
              <Link href="/hub/creator/submit" className="btn-tonal text-[13px] px-5 py-2">
                Criar primeiro projeto
              </Link>
            </div>
          ) : (
            <div>
              {projects.map((project, index) => {
                const stageMeta = STAGE_META[project.stage] || STAGE_META.concept
                return (
                  <div
                    key={project.id}
                    className="flex items-start gap-4 px-6 py-5 cursor-pointer transition-colors"
                    style={index > 0 ? { borderTop: '1px solid var(--outline-var)' } : undefined}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--surface-high)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--surface-cont)',
                        border: '1px solid var(--outline-var)',
                        color: 'var(--on-surface-var)',
                      }}
                    >
                      {ic('M2 2.5A.5.5 0 012.5 2h5l3.5 3.5v8a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-11zM7.5 2v3.5h3.5')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <p
                            className="text-[14px] font-semibold"
                            style={{ color: 'var(--on-surface)' }}
                          >
                            {project.title}
                          </p>
                          <p
                            className="text-[13px] mt-0.5 leading-relaxed"
                            style={{ color: 'var(--on-surface-var)' }}
                          >
                            {project.description}
                          </p>
                        </div>
                        <span
                          className="badge text-[11px] flex-shrink-0"
                          style={stageMeta.style}
                        >
                          {stageMeta.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2.5">
                        <span
                          className="text-[12px]"
                          style={{ color: 'var(--on-surface-var)' }}
                        >
                          {project.sector}
                        </span>
                        <span
                          className="text-[12px] font-mono"
                          style={{ color: 'var(--on-surface-var)' }}
                        >
                          Atualizado em {new Date(project.updated_at).toLocaleDateString('pt-BR')}
                        </span>
                        {project.submitted_to_prodigy && (
                          <span
                            className="text-[12px] font-semibold"
                            style={{ color: 'var(--success)' }}
                          >
                            Submetido
                          </span>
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
    </div>
  )
}
