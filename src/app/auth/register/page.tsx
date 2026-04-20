'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import type { UserRole } from '@/types'

type RoleDef = { value: UserRole; label: string; desc: string; note?: string }

const ROLES: RoleDef[] = [
  { value: 'founder',   label: 'Founder Parceiro',      desc: 'Startup ativa no portfólio Prodigy. Acesso a Kanban, KPIs e AI Scanner.' },
  { value: 'creator',   label: 'Creator',                desc: 'Ideia ou pré-MVP. Acesso ao Pitch Builder, busca de co-founders e submissão.' },
  { value: 'community', label: 'Comunidade',             desc: 'Mentor, parceiro, entusiasta. Feed, eventos e ranking da comunidade.' },
  { value: 'investor',  label: 'Investidor Qualificado', desc: 'Deal flow e portfólio. Requer verificação KYC conforme regulação CVM.', note: 'KYC obrigatório' },
]

export default function RegisterPage() {
  const router = useRouter()
  const [role, setRole]         = useState<UserRole | ''>('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!role) { setError('Selecione um perfil para continuar.'); return }
    setLoading(true); setError('')
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName, role } },
      })
      if (signUpError) throw signUpError
      if (data.user) {
        await supabase.from('profiles').insert({ id: data.user.id, email, full_name: fullName, role })
        if (role === 'investor') await supabase.from('investor_profiles').insert({ profile_id: data.user.id })
      }
      router.push('/auth/onboarding')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar conta'
      setError(msg.includes('already registered') ? 'E-mail já cadastrado.' : msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-app flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-[480px]">

        {/* Header */}
        <div className="flex items-center gap-2 mb-10">
          <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 12V5.5L7 2.5L11.5 5.5V12H8.5V8H5.5V12H2.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-hi font-semibold">Prodigy Hub</span>
        </div>

        <h1 className="text-hi text-[22px] font-semibold mb-1">Criar conta</h1>
        <p className="text-mid text-[14px] mb-8">
          Já tem conta?{' '}
          <Link href="/auth/login" className="text-accent hover:underline font-medium">Entrar</Link>
        </p>

        {/* Role selection */}
        <div className="mb-6">
          <p className="label mb-3">Selecione seu perfil</p>
          <div className="space-y-2">
            {ROLES.map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`w-full flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${
                  role === r.value
                    ? 'border-accent bg-accent-dim'
                    : 'border-line bg-surface hover:border-lo'
                }`}
              >
                {/* Radio indicator */}
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${
                  role === r.value ? 'border-accent' : 'border-lo'
                }`}>
                  {role === r.value && <div className="w-1.5 h-1.5 rounded-full bg-accent"/>}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-hi text-[13px] font-medium">{r.label}</span>
                    {r.note && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-warning/40 text-warning bg-warning/10">
                        {r.note}
                      </span>
                    )}
                  </div>
                  <p className="text-lo text-[12px] mt-0.5 leading-relaxed">{r.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-danger/10 border border-danger/25 rounded-md px-3 py-2.5 text-danger text-[13px]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                <path d="M7 1.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM7 4.5v3M7 9.5v.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-mid mb-1.5">Nome completo</label>
            <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
              className="input" placeholder="Seu nome completo" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-mid mb-1.5">E-mail</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="input" placeholder="seu@email.com" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-mid mb-1.5">Senha</label>
            <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)}
              className="input" placeholder="Mínimo 8 caracteres" />
          </div>

          <button type="submit" disabled={loading || !role} className="btn-primary w-full py-2.5 mt-2">
            {loading
              ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin"/>Criando conta…</>
              : 'Criar conta'}
          </button>
        </form>

        <p className="text-lo text-[12px] mt-6 text-center">
          Ao criar sua conta você concorda com os Termos de Uso do Prodigy Hub.
        </p>
      </div>
    </div>
  )
}
