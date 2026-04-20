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
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--surface-dim)' }}>
      <div
        className="w-6 h-6 rounded-full border-2 animate-spin"
        style={{ borderColor: 'var(--outline-var)', borderTopColor: 'var(--primary)' }}
      />
    </div>
  )

  const config = ROLE_CONFIG[role || 'founder'] || ROLE_CONFIG.founder
  const firstName = name.split(' ')[0] || 'seja bem-vindo'

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--surface-dim)' }}
    >
      <div className="w-full max-w-[440px] animate-fade-in">

        {/* Logo mark */}
        <div className="flex items-center gap-3 mb-12">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--primary-container)' }}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M4 19V9L11 4L18 9V19H13.5V13H8.5V19H4Z" fill="var(--on-primary-cont)"/>
            </svg>
          </div>
          <span className="text-[17px] font-semibold" style={{ color: 'var(--on-surface)' }}>Prodigy Hub</span>
        </div>

        {/* Success check circle */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-8"
          style={{
            background: 'color-mix(in srgb, var(--success) 12%, transparent)',
            border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M5 14l6.5 6.5 11.5-11.5" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h1
          className="text-[28px] font-semibold mb-3"
          style={{ color: 'var(--on-surface)' }}
        >
          {config.title}, {firstName}.
        </h1>
        <p
          className="text-[15px] leading-relaxed mb-8"
          style={{ color: 'var(--on-surface-var)' }}
        >
          {config.desc}
        </p>

        {role === 'investor' && (
          <div
            className="rounded-2xl p-5 mb-8"
            style={{
              background: 'color-mix(in srgb, var(--warning) 8%, var(--surface-cont))',
              border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
            }}
          >
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
              <span className="font-semibold" style={{ color: 'var(--warning)' }}>KYC obrigatório — </span>
              como investidor qualificado você precisará completar a verificação de identidade antes
              de acessar o portfólio e deal flow.
            </p>
          </div>
        )}

        <button
          onClick={() => router.push(`/hub/${role}`)}
          className="btn-filled w-full"
          style={{ paddingTop: '13px', paddingBottom: '13px' }}
        >
          {config.cta}
        </button>

        <p className="text-[12px] text-center mt-6" style={{ color: 'var(--on-surface-var)' }}>
          Prodigy Hub · {new Date().getFullYear()} Grupo Prodigy Concept S/A
        </p>
      </div>
    </div>
  )
}
