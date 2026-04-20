'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import type { UserRole } from '@/types'

const ROLES: { value: UserRole; label: string; icon: string; desc: string }[] = [
  { value: 'founder',   icon: '🚀', label: 'Founder Parceiro',    desc: 'Startup ativa no portfólio' },
  { value: 'creator',   icon: '💡', label: 'Criador Aspirante',   desc: 'Ideia ou pré-MVP' },
  { value: 'community', icon: '🌐', label: 'Comunidade',           desc: 'Mentor, parceiro ou fã' },
  { value: 'investor',  icon: '💼', label: 'Investidor Qualificado', desc: 'Requer KYC/CVM' },
]

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep]         = useState<1|2>(1)
  const [role, setRole]         = useState<UserRole | ''>('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!role) { setError('Selecione um perfil'); return }
    setLoading(true)
    setError('')

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role } },
      })
      if (signUpError) throw signUpError

      // Insert profile row
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          email,
          full_name: fullName,
          role,
        })

        // Create investor_profile row if investor
        if (role === 'investor') {
          await supabase.from('investor_profiles').insert({ profile_id: data.user.id })
        }
      }

      router.push('/auth/onboarding')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar conta'
      setError(msg.includes('already registered') ? 'E-mail já cadastrado.' : msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_40%_40%,rgba(143,8,250,.18)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-sm">PC</div>
            <div className="text-left">
              <div className="text-white font-bold text-sm">Prodigy Hub</div>
              <div className="text-white/40 text-xs">Criar conta</div>
            </div>
          </div>
          <h1 className="text-white text-2xl font-extrabold">Escolha seu perfil</h1>
          <p className="text-white/50 text-sm mt-2">Seu acesso é personalizado pelo perfil selecionado</p>
        </div>

        {/* Step 1: Role selection */}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            {ROLES.map(r => (
              <button key={r.value} type="button"
                onClick={() => setRole(r.value)}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  role === r.value
                    ? 'border-primary bg-primary/15 shadow-[0_0_20px_rgba(143,8,250,.3)]'
                    : 'border-white/10 bg-white/4 hover:border-white/25'
                }`}
              >
                <div className="text-2xl mb-2">{r.icon}</div>
                <div className="text-white font-bold text-sm leading-tight">{r.label}</div>
                <div className="text-white/40 text-xs mt-1">{r.desc}</div>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Fill in details */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">Nome completo</label>
              <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
                className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-primary transition-colors text-sm"
                placeholder="Seu nome completo" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">E-mail</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-primary transition-colors text-sm"
                placeholder="seu@email.com" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">Senha</label>
              <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)}
                className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-primary transition-colors text-sm"
                placeholder="Mínimo 8 caracteres" />
            </div>

            {role && (
              <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3">
                <span className="text-xl">{ROLES.find(r => r.value === role)?.icon}</span>
                <div>
                  <div className="text-white text-sm font-semibold">{ROLES.find(r => r.value === role)?.label}</div>
                  <button type="button" onClick={() => setRole('')} className="text-primary text-xs underline">Trocar perfil</button>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading || !role}
              className="mt-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-3.5 transition-colors">
              {loading ? 'Criando conta…' : 'Criar minha conta →'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <p className="text-white/40 text-sm">
              Já tem conta?{' '}
              <Link href="/auth/login" className="text-primary hover:text-primary-hover font-semibold">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
