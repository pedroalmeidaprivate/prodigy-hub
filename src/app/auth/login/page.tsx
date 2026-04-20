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
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      // Check if 2FA is enabled
      const { data: profile } = await supabase
        .from('profiles').select('two_fa_enabled, role').eq('id', data.user.id).single()

      if (profile?.two_fa_enabled) {
        router.push('/auth/verify-2fa')
      } else {
        router.push(`/hub/${profile?.role || 'founder'}`)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao fazer login'
      setError(message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_60%_40%,rgba(143,8,250,.2)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="https://www.prodigyconcept.com" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-sm">PC</div>
            <div className="text-left">
              <div className="text-white font-bold text-sm leading-tight">Prodigy Concept</div>
              <div className="text-white/40 text-xs">Venture Builder · S/A</div>
            </div>
          </a>
          <h1 className="text-white text-2xl font-extrabold">Entrar no Prodigy Hub</h1>
          <p className="text-white/50 text-sm mt-2">Acesse sua área exclusiva</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">E-mail</label>
              <input
                type="email" required autoComplete="email"
                value={email} onChange={e => setEmail(e.target.value)}
                className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-primary transition-colors text-sm"
                placeholder="seu@email.com"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">Senha</label>
              <input
                type="password" required autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)}
                className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-primary transition-colors text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="mt-2 bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-bold rounded-xl py-3.5 transition-colors"
            >
              {loading ? 'Entrando…' : 'Entrar →'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <p className="text-white/40 text-sm">
              Ainda não tem conta?{' '}
              <Link href="/auth/register" className="text-primary hover:text-primary-hover font-semibold">
                Cadastre-se
              </Link>
            </p>
          </div>
        </div>

        {/* Demo access hint */}
        <div className="mt-4 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3 text-center">
          <p className="text-white/60 text-xs">
            <span className="text-primary font-semibold">Demo:</span>{' '}
            Cadastre-se para explorar todos os perfis — Founder, Criador, Comunidade e Investidor.
          </p>
        </div>
      </div>
    </div>
  )
}
