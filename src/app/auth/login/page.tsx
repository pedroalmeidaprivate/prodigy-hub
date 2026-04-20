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
    <div className="min-h-screen bg-app flex">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between w-[440px] bg-surface border-r border-line p-10 flex-shrink-0">
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 12V5.5L7 2.5L11.5 5.5V12H8.5V8H5.5V12H2.5Z" fill="white"/>
              </svg>
            </div>
            <span className="text-hi font-semibold text-[15px]">Prodigy Hub</span>
          </div>

          <div className="space-y-8">
            <div>
              <div className="text-accent text-[11px] font-semibold uppercase tracking-widest mb-3">Plataforma integrada</div>
              <h2 className="text-hi text-2xl font-semibold leading-snug">Tudo o que seu negócio precisa para crescer dentro do ecossistema Prodigy.</h2>
            </div>

            <div className="space-y-5">
              {[
                { title: 'Para Founders', desc: 'Kanban, KPIs e diagnóstico de maturidade com IA.' },
                { title: 'Para Criadores', desc: 'Construa seu pitch, encontre co-founders, submeta projetos.' },
                { title: 'Para Investidores', desc: 'Deal flow, cap table e KYC regulatório integrado.' },
                { title: 'Para a Comunidade', desc: 'Feed, eventos, ranking e casos de sucesso.' },
              ].map(f => (
                <div key={f.title} className="flex gap-3">
                  <div className="w-1 h-1 rounded-full bg-accent mt-2 flex-shrink-0" />
                  <div>
                    <div className="text-hi text-[13px] font-medium">{f.title}</div>
                    <div className="text-lo text-[12px] mt-0.5">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-lo text-[12px]">© 2026 Grupo Prodigy Concept S/A</p>
      </div>

      {/* ── Right: form ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[380px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-7 h-7 rounded bg-accent flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 12V5.5L7 2.5L11.5 5.5V12H8.5V8H5.5V12H2.5Z" fill="white"/>
              </svg>
            </div>
            <span className="text-hi font-semibold">Prodigy Hub</span>
          </div>

          <h1 className="text-hi text-[22px] font-semibold mb-1">Entrar</h1>
          <p className="text-mid text-[14px] mb-8">
            Não tem conta?{' '}
            <Link href="/auth/register" className="text-accent hover:underline font-medium">Cadastre-se</Link>
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 bg-danger/10 border border-danger/25 rounded-md px-3 py-2.5 text-danger text-[13px]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                  <path d="M7 1.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM7 4.5v3M7 9.5v.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-mid mb-1.5">E-mail</label>
              <input
                type="email" required autoComplete="email"
                value={email} onChange={e => setEmail(e.target.value)}
                className="input" placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-mid mb-1.5">Senha</label>
              <input
                type="password" required autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)}
                className="input" placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-2.5">
              {loading
                ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin"/>Entrando…</>
                : 'Entrar'}
            </button>
          </form>

          <div className="mt-8 p-4 bg-surface border border-line rounded-md">
            <p className="text-lo text-[12px] leading-relaxed">
              <span className="text-mid font-medium">Acesso demonstração — </span>
              Crie uma conta para explorar os quatro perfis disponíveis: Founder, Creator, Comunidade e Investidor.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
