'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const ROLE_CONFIG: Record<string, { title: string; desc: string; cta: string }> = {
  founder:   {
    title: 'Conta criada',
    desc:  'Seu dashboard inclui o Kanban de fases da startup, KPIs em tempo real e diagnósticos de maturidade com IA.',
    cta:   'Ir para o dashboard',
  },
  creator:   {
    title: 'Conta criada',
    desc:  'Você pode enviar projetos, gerar pitch decks com IA e encontrar co-founders alinhados ao seu perfil.',
    cta:   'Ir para meus projetos',
  },
  community: {
    title: 'Conta criada',
    desc:  'Participe do feed, fórum e ranking da comunidade. Ganhe pontos ao contribuir com o ecossistema.',
    cta:   'Ir para o feed',
  },
  investor:  {
    title: 'Conta criada',
    desc:  'Complete a verificação KYC para acessar o portfólio, deal flow e analytics preditivos do ecossistema Prodigy.',
    cta:   'Ir para o portfólio',
  },
}

export default function OnboardingPage() {
  const router = useRouter()
  const [role, setRole]   = useState<string | null>(null)
  const [name, setName]   = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/auth/login'); return }
      supabase.from('profiles').select('role,full_name').eq('id', user.id).single()
        .then(({ data }) => {
          setRole(data?.role || 'founder')
          setName(data?.full_name || '')
          setReady(true)
        })
    })
  }, [router])

  if (!ready) return (
    <div className="min-h-screen bg-app flex items-center justify-center">
      <div className="w-5 h-5 border border-lo border-t-accent rounded-full animate-spin" />
    </div>
  )

  const config = ROLE_CONFIG[role || 'founder'] || ROLE_CONFIG.founder
  const firstName = name.split(' ')[0] || 'seja bem-vindo'

  return (
    <div className="min-h-screen bg-app flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] animate-fade-in">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-12">
          <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 12V5.5L7 2.5L11.5 5.5V12H8.5V8H5.5V12H2.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-hi font-semibold">Prodigy Hub</span>
        </div>

        {/* Check icon */}
        <div className="w-12 h-12 rounded-full bg-success/10 border border-success/30 flex items-center justify-center mb-6">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 10l5 5 9-9" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h1 className="text-hi text-[24px] font-semibold mb-1">
          {config.title}, {firstName}.
        </h1>
        <p className="text-mid text-[14px] leading-relaxed mb-8">
          {config.desc}
        </p>

        {role === 'investor' && (
          <div className="card p-4 border-warning/25 bg-warning/5 mb-6">
            <p className="text-mid text-[13px] leading-relaxed">
              <span className="text-warning font-semibold">KYC obrigatório —</span> como investidor qualificado você precisará
              completar a verificação de identidade antes de acessar o portfólio e deal flow.
            </p>
          </div>
        )}

        <button
          onClick={() => router.push(`/hub/${role}`)}
          className="btn-primary w-full py-2.5"
        >
          {config.cta} →
        </button>

        <p className="text-lo text-[12px] text-center mt-6">
          Prodigy Hub · {new Date().getFullYear()} Grupo Prodigy Concept S/A
        </p>
      </div>
    </div>
  )
}
