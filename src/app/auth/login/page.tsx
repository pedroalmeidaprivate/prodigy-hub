'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      const { data: profile } = await supabase
        .from('profiles').select('two_fa_enabled, role').eq('id', data.user.id).single()
      if (profile?.two_fa_enabled) router.push('/auth/verify-2fa')
      else router.push(`/hub/${profile?.role || 'founder'}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao fazer login'
      setError(msg === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--surface-dim)' }}>

      {/* Left panel — hidden on mobile */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-10"
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--outline-var)' }}
      >
        <div>
          {/* Logo mark */}
          <div className="flex items-center gap-3 mb-16">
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

          <div className="space-y-10">
            <div>
              <div
                className="label mb-4"
                style={{ color: 'var(--primary)' }}
              >
                Plataforma integrada
              </div>
              <h2
                className="text-[26px] font-semibold leading-snug"
                style={{ color: 'var(--on-surface)' }}
              >
                Tudo o que seu negócio precisa para crescer dentro do ecossistema Prodigy.
              </h2>
            </div>

            <div className="space-y-6">
              {[
                { title: 'Para Founders',     desc: 'Kanban, KPIs e diagnóstico de maturidade com IA.' },
                { title: 'Para Criadores',    desc: 'Construa seu pitch, encontre co-founders, submeta projetos.' },
                { title: 'Para Investidores', desc: 'Deal flow, cap table e KYC regulatório integrado.' },
                { title: 'Para a Comunidade', desc: 'Feed, eventos, ranking e casos de sucesso.' },
              ].map(f => (
                <div key={f.title} className="flex gap-4">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                    style={{ background: 'var(--primary)' }}
                  />
                  <div>
                    <div className="text-[14px] font-medium" style={{ color: 'var(--on-surface)' }}>{f.title}</div>
                    <div className="text-[13px] mt-0.5" style={{ color: 'var(--on-surface-var)' }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-[12px]" style={{ color: 'var(--on-surface-var)' }}>
          © 2026 Grupo Prodigy Concept S/A
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[440px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--primary-container)' }}
            >
              <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
                <path d="M4 19V9L11 4L18 9V19H13.5V13H8.5V19H4Z" fill="var(--on-primary-cont)"/>
              </svg>
            </div>
            <span className="text-[16px] font-semibold" style={{ color: 'var(--on-surface)' }}>Prodigy Hub</span>
          </div>

          <h1
            className="text-[28px] font-semibold mb-2"
            style={{ color: 'var(--on-surface)' }}
          >
            Entrar
          </h1>
          <p className="text-[15px] mb-8" style={{ color: 'var(--on-surface-var)' }}>
            Não tem conta?{' '}
            <Link
              href="/auth/register"
              className="font-medium hover:underline"
              style={{ color: 'var(--primary)' }}
            >
              Cadastre-se
            </Link>
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div
                className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-[13px]"
                style={{
                  background: 'color-mix(in srgb, var(--error) 10%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--error) 30%, transparent)',
                  color: 'var(--error)',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="flex-shrink-0">
                  <path d="M7.5 2a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM7.5 5v3.5M7.5 10v.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            <div>
              <label
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'var(--on-surface-var)' }}
              >
                E-mail
              </label>
              <input
                type="email" required autoComplete="email"
                value={email} onChange={e => setEmail(e.target.value)}
                className="input" placeholder="seu@email.com"
              />
            </div>

            <div>
              <label
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'var(--on-surface-var)' }}
              >
                Senha
              </label>
              <input
                type="password" required autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)}
                className="input" placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-filled w-full mt-2"
              style={{ paddingTop: '12px', paddingBottom: '12px' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                    style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                  />
                  Entrando…
                </span>
              ) : 'Entrar'}
            </button>
          </form>

          <div
            className="mt-8 p-5 rounded-2xl"
            style={{ background: 'var(--surface-cont)', border: '1px solid var(--outline-var)' }}
          >
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
              <span className="font-semibold" style={{ color: 'var(--on-surface)' }}>
                Acesso demonstração —{' '}
              </span>
              Crie uma conta para explorar os quatro perfis disponíveis: Founder, Creator, Comunidade e Investidor.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
