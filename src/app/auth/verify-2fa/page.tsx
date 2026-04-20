'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Verify2FAPage() {
  const router  = useRouter()
  const [code, setCode]     = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Mock 2FA verification — in production, verify TOTP against stored secret
      // Using otplib: totp.verify({ token: code, secret: user.two_fa_secret })
      if (code.length !== 6 || isNaN(Number(code))) {
        throw new Error('Código inválido. Use os 6 dígitos do seu aplicativo autenticador.')
      }

      // Simulated success (always passes in mock mode)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Sessão expirada')

      const { data: profile } = await supabase
        .from('profiles').select('role').eq('id', user.id).single()

      router.push(`/hub/${profile?.role || 'founder'}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro na verificação')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_40%,rgba(143,8,250,.2)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-4">🔐</div>
          <h1 className="text-white text-2xl font-extrabold">Verificação em 2 etapas</h1>
          <p className="text-white/50 text-sm mt-2">Digite o código do seu aplicativo autenticador (Google Authenticator, Authy, etc.)</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <form onSubmit={handleVerify} className="flex flex-col gap-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>
            )}
            <input
              type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
              value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
              className="bg-white/8 border border-white/15 rounded-xl px-4 py-4 text-white text-center text-2xl font-mono tracking-widest placeholder-white/20 outline-none focus:border-primary transition-colors"
              placeholder="000000" autoFocus
            />
            <button type="submit" disabled={loading || code.length !== 6}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-3.5 transition-colors">
              {loading ? 'Verificando…' : 'Verificar código'}
            </button>
          </form>

          <p className="text-white/30 text-xs text-center mt-4">
            Código válido por 30 segundos · Modo demo: qualquer 6 dígitos funciona
          </p>
        </div>
      </div>
    </div>
  )
}
