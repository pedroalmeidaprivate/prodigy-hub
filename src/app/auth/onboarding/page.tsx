'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function OnboardingPage() {
  const router = useRouter()
  const [role, setRole] = useState<string | null>(null)
  const [name, setName] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/auth/login'); return }
      supabase.from('profiles').select('role,full_name').eq('id', user.id).single()
        .then(({ data }) => { setRole(data?.role || null); setName(data?.full_name || '') })
    })
  }, [router])

  const roleConfig: Record<string, { icon: string; title: string; desc: string }> = {
    founder:   { icon: '🚀', title: 'Bem-vindo, Founder!',    desc: 'Seu dashboard mostra o Kanban de fases da sua startup, KPIs em tempo real e os insights da IA.' },
    creator:   { icon: '💡', title: 'Bem-vindo, Criador!',    desc: 'Você pode fazer upload de projetos, gerar pitch decks com IA e encontrar co-founders.' },
    community: { icon: '🌐', title: 'Bem-vindo à Comunidade!', desc: 'Participe do fórum, conquiste pontos e acompanhe o Success Feed do ecossistema.' },
    investor:  { icon: '💼', title: 'Bem-vindo, Investidor!', desc: 'Complete seu KYC para acessar o portfólio exclusivo, deal flow e analytics preditivos.' },
  }

  const config = role ? roleConfig[role] : null

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_40%,rgba(143,8,250,.2)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative text-center max-w-md">
        {config ? (
          <>
            <div className="text-6xl mb-6">{config.icon}</div>
            <h1 className="text-white text-3xl font-extrabold mb-4">
              {config.title}
              {name && <><br /><span className="text-primary">{name.split(' ')[0]}</span></>}
            </h1>
            <p className="text-white/60 mb-8 leading-relaxed">{config.desc}</p>
            <button
              onClick={() => router.push(`/hub/${role}`)}
              className="bg-primary hover:bg-primary-hover text-white font-bold rounded-xl px-8 py-4 text-lg transition-colors"
            >
              Ir para meu dashboard →
            </button>
          </>
        ) : (
          <div className="text-white/40">Carregando…</div>
        )}
      </div>
    </div>
  )
}
