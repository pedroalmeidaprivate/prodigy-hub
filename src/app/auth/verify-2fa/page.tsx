'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Verify2FAPage() {
  const router = useRouter()
  const [code, setCode]     = useState('')
  const [error, setError]   = useState('')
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
    <div className="min-h-screen bg-app flex items-center justify-center p-6">
      <div className="w-full max-w-[360px]">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-10">
          <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 12V5.5L7 2.5L11.5 5.5V12H8.5V8H5.5V12H2.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-hi font-semibold">Prodigy Hub</span>
        </div>

        <h1 className="text-hi text-[22px] font-semibold mb-1">Verificação em 2 etapas</h1>
        <p className="text-mid text-[14px] mb-8 leading-relaxed">
          Digite o código de 6 dígitos do seu aplicativo autenticador (Google Authenticator, Authy, etc.)
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-danger/10 border border-danger/25 rounded-md px-3 py-2.5 text-danger text-[13px]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                <path d="M7 1.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM7 4.5v3M7 9.5v.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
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
            className="input text-center text-3xl font-mono tracking-widest py-4"
          />

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="btn-primary w-full py-2.5 mt-2"
          >
            {loading
              ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" />Verificando…</>
              : 'Verificar código'}
          </button>
        </form>

        <p className="text-lo text-[11px] text-center mt-6">
          Código válido por 30 segundos · Modo demo: qualquer 6 dígitos funciona
        </p>
      </div>
    </div>
  )
}
