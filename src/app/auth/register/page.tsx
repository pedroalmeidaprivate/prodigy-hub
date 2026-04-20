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
    <div
      className="min-h-screen flex items-start justify-center py-12 px-4"
      style={{ background: 'var(--surface-dim)' }}
    >
      <div className="w-full max-w-[500px]">

        {/* Logo mark */}
        <div className="flex items-center gap-3 mb-10">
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

        <h1
          className="text-[28px] font-semibold mb-2"
          style={{ color: 'var(--on-surface)' }}
        >
          Criar conta
        </h1>
        <p className="text-[15px] mb-8" style={{ color: 'var(--on-surface-var)' }}>
          Já tem conta?{' '}
          <Link
            href="/auth/login"
            className="font-medium hover:underline"
            style={{ color: 'var(--primary)' }}
          >
            Entrar
          </Link>
        </p>

        {/* Role selector */}
        <div className="mb-6">
          <p className="label mb-3" style={{ color: 'var(--on-surface-var)' }}>Selecione seu perfil</p>
          <div className="space-y-2.5">
            {ROLES.map(r => {
              const isSelected = role === r.value
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className="w-full flex items-start gap-3.5 p-4 rounded-2xl text-left transition-all"
                  style={{
                    border: isSelected
                      ? '1px solid var(--primary)'
                      : '1px solid var(--outline-var)',
                    background: isSelected
                      ? 'color-mix(in srgb, var(--primary-container) 10%, var(--surface-cont))'
                      : 'var(--surface-cont)',
                  }}
                >
                  {/* Radio indicator */}
                  <div
                    className="w-5 h-5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center border-2 transition-colors"
                    style={{
                      borderColor: isSelected ? 'var(--primary)' : 'var(--outline)',
                    }}
                  >
                    {isSelected && (
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--primary)' }}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[14px] font-medium"
                        style={{ color: 'var(--on-surface)' }}
                      >
                        {r.label}
                      </span>
                      {r.note && (
                        <span
                          className="badge text-[11px] font-semibold"
                          style={{
                            border: '1px solid color-mix(in srgb, var(--warning) 40%, transparent)',
                            color: 'var(--warning)',
                            background: 'color-mix(in srgb, var(--warning) 10%, transparent)',
                          }}
                        >
                          {r.note}
                        </span>
                      )}
                    </div>
                    <p
                      className="text-[13px] mt-1 leading-relaxed"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      {r.desc}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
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
              Nome completo
            </label>
            <input
              type="text" required
              value={fullName} onChange={e => setFullName(e.target.value)}
              className="input" placeholder="Seu nome completo"
            />
          </div>
          <div>
            <label
              className="block text-[13px] font-medium mb-2"
              style={{ color: 'var(--on-surface-var)' }}
            >
              E-mail
            </label>
            <input
              type="email" required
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
              type="password" required minLength={8}
              value={password} onChange={e => setPassword(e.target.value)}
              className="input" placeholder="Mínimo 8 caracteres"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !role}
            className="btn-filled w-full mt-2"
            style={{ paddingTop: '12px', paddingBottom: '12px' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                />
                Criando conta…
              </span>
            ) : 'Criar conta'}
          </button>
        </form>

        <p className="text-[12px] mt-6 text-center" style={{ color: 'var(--on-surface-var)' }}>
          Ao criar sua conta você concorda com os Termos de Uso do Prodigy Hub.
        </p>
      </div>
    </div>
  )
}
