'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Verify2FAPage() {
  const router = useRouter()
  const [code, setCode]       = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      if (code.length !== 6 || isNaN(Number(code))) {
        throw new Error('Código inválido. Use os 6 dígitos do seu aplicativo autenticador.')
      }
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Sessão expirada. Faça login novamente.')
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      router.push(`/hub/${profile?.role || 'founder'}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro na verificação')
    } finally { setLoading(false) }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--surface-dim)' }}
    >
      <div className="w-full max-w-[380px]">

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

        {/* Lock icon in circle */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-8 mx-auto"
          style={{
            background: 'color-mix(in srgb, var(--primary-container) 20%, var(--surface))',
            border: '1px solid var(--outline-var)',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="6" y="13" width="16" height="11" rx="2.5" stroke="var(--primary)" strokeWidth="1.6"/>
            <path d="M9 13V9.5a5 5 0 0110 0V13" stroke="var(--primary)" strokeWidth="1.6" strokeLinecap="round"/>
            <circle cx="14" cy="18.5" r="1.5" fill="var(--primary)"/>
          </svg>
        </div>

        <h1
          className="text-[28px] font-semibold mb-3 text-center"
          style={{ color: 'var(--on-surface)' }}
        >
          Verificação em 2 etapas
        </h1>
        <p
          className="text-[15px] mb-8 leading-relaxed text-center"
          style={{ color: 'var(--on-surface-var)' }}
        >
          Digite o código de 6 dígitos do seu aplicativo autenticador (Google Authenticator, Authy, etc.)
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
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

          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000 000"
            autoFocus
            className="input text-center text-[32px] font-mono tracking-[0.25em]"
            style={{ paddingTop: '18px', paddingBottom: '18px' }}
          />

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="btn-filled w-full mt-2"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                />
                Verificando…
              </span>
            ) : 'Verificar código'}
          </button>
        </form>

        <div
          className="mt-8 p-4 rounded-2xl text-center"
          style={{ background: 'var(--surface-cont)', border: '1px solid var(--outline-var)' }}
        >
          <p className="text-[12px]" style={{ color: 'var(--on-surface-var)' }}>
            Código válido por 30 segundos · Modo demo: qualquer 6 dígitos funciona
          </p>
        </div>
      </div>
    </div>
  )
}
