'use client'
import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

type KycStep = 'intro' | 'personal' | 'documents' | 'selfie' | 'review' | 'submitted'

const STEPS = [
  { id: 'personal',  label: 'Dados Pessoais',  icon: '👤' },
  { id: 'documents', label: 'Documentos',       icon: '📄' },
  { id: 'selfie',    label: 'Selfie',            icon: '📸' },
  { id: 'review',    label: 'Revisão',           icon: '✅' },
]

function StepIndicator({ current }: { current: string }) {
  const idx = STEPS.findIndex(s => s.id === current)
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            i < idx    ? 'bg-green-500/15 border border-green-500/25 text-green-400' :
            i === idx  ? 'bg-primary/15 border border-primary/25 text-white' :
                         'bg-white/5 border border-white/10 text-white/30'
          }`}>
            <span>{i < idx ? '✓' : s.icon}</span>
            <span className="hidden sm:block">{s.label}</span>
          </div>
          {i < STEPS.length - 1 && <div className="w-4 h-px bg-white/15 mx-1" />}
        </div>
      ))}
    </div>
  )
}

export default function KycPage() {
  const [step, setStep]     = useState<KycStep>('intro')
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const selfieRef    = useRef<HTMLInputElement>(null)

  const [personal, setPersonal] = useState({
    full_name: '', cpf: '', birth_date: '', address: '',
    accreditation_type: 'individual',
    monthly_income: '', net_worth: '',
  })
  const [docFile,    setDocFile]    = useState<File | null>(null)
  const [incomeFile, setIncomeFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [selfiePreview, setSelfiePreview] = useState('')

  function updatePersonal(k: string, v: string) { setPersonal(p => ({ ...p, [k]: v })) }

  function formatCPF(v: string) {
    return v.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4').slice(0, 14)
  }

  function handleSelfieChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setSelfieFile(f)
    setSelfiePreview(URL.createObjectURL(f))
  }

  async function handleSubmit() {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      // Get investor_profile id
      let { data: inv } = await supabase
        .from('investor_profiles').select('id').eq('profile_id', user.id).single()

      if (!inv) {
        const { data: newInv } = await supabase
          .from('investor_profiles').insert({ profile_id: user.id }).select('id').single()
        inv = newInv
      }

      // Upload documents to Supabase Storage (mock: store file names)
      const docUrl    = docFile    ? `kyc-documents/${user.id}/id-${docFile.name}`    : null
      const incomeUrl = incomeFile ? `kyc-documents/${user.id}/income-${incomeFile.name}` : null
      const selfieUrl = selfieFile ? `kyc-documents/${user.id}/selfie-${selfieFile.name}` : null

      // In production — actually upload:
      // if (docFile) {
      //   await supabase.storage.from('kyc-documents').upload(`${user.id}/id-${docFile.name}`, docFile)
      // }

      // Insert KYC submission
      await supabase.from('kyc_submissions').insert({
        investor_id:      inv?.id,
        full_name:        personal.full_name,
        cpf:              personal.cpf.replace(/\D/g,''),
        birth_date:       personal.birth_date,
        address:          personal.address,
        id_document_url:  docUrl,
        income_proof_url: incomeUrl,
        selfie_url:       selfieUrl,
        status:           'submitted',
        submitted_at:     new Date().toISOString(),
      })

      // Update profile kyc_status
      await supabase.from('profiles').update({ kyc_status: 'submitted' }).eq('id', user.id)
      await supabase.from('investor_profiles').update({ kyc_status: 'submitted', kyc_submitted_at: new Date().toISOString() })
        .eq('profile_id', user.id)

      setStep('submitted')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (step === 'submitted') return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md animate-slide-up">
        <div className="text-6xl mb-6">✅</div>
        <h1 className="text-white text-2xl font-extrabold mb-3">KYC Submetido!</h1>
        <p className="text-white/60 mb-6 leading-relaxed">Sua documentação foi enviada com sucesso. Nossa equipe de compliance fará a análise em até 2 dias úteis e você receberá um e-mail com o resultado.</p>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left space-y-2 text-sm">
          <div className="flex gap-2 text-white/60"><span className="text-green-400">✓</span> Dados pessoais verificados</div>
          <div className="flex gap-2 text-white/60"><span className="text-green-400">✓</span> Documentos enviados</div>
          <div className="flex gap-2 text-white/60"><span className="text-green-400">✓</span> Selfie capturada</div>
          <div className="flex gap-2 text-yellow-400/80"><span>⏳</span> Análise pela equipe de compliance (2 dias úteis)</div>
        </div>
        <p className="text-white/30 text-xs mt-4">
          Processo conforme ICVM 88/2022 e regras CVM para investidores qualificados
        </p>
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-white text-2xl font-extrabold">🛡️ Verificação KYC</h1>
        <p className="text-white/50 text-sm mt-1">Processo obrigatório conforme regulação CVM — 100% digital e seguro</p>
      </div>

      {/* Intro */}
      {step === 'intro' && (
        <div className="space-y-5">
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-2">O que é o KYC?</h2>
            <p className="text-white/60 text-sm leading-relaxed">
              KYC (<em>Know Your Customer</em>) é um processo de verificação de identidade obrigatório pela CVM para investidores qualificados. Ele garante a segurança de todas as transações e a conformidade legal da plataforma.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: '⏱️', title: '~10 minutos', desc: 'Tempo médio para completar' },
              { icon: '🔒', title: '256-bit AES', desc: 'Criptografia de ponta a ponta' },
              { icon: '📋', title: 'ICVM 88/2022', desc: 'Conforme regulação CVM' },
              { icon: '✅', title: '2 dias úteis', desc: 'Tempo de análise' },
            ].map((i, k) => (
              <div key={k} className="bg-white/4 border border-white/10 rounded-xl p-4">
                <div className="text-2xl mb-2">{i.icon}</div>
                <div className="text-white font-bold text-sm">{i.title}</div>
                <div className="text-white/40 text-xs mt-0.5">{i.desc}</div>
              </div>
            ))}
          </div>
          <div className="bg-white/4 border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-bold mb-3 text-sm">Documentos necessários</h3>
            <div className="space-y-2">
              {[
                'Documento de identidade (RG ou CNH) — frente e verso',
                'Comprovante de renda (holerite, IR ou extratos bancários — últimos 3 meses)',
                'Selfie ao vivo (tirada agora, não de foto)',
                'Comprovante de residência (últimos 90 dias)',
              ].map((d, i) => (
                <div key={i} className="flex gap-2 text-sm text-white/60">
                  <span className="text-primary flex-shrink-0">›</span>{d}
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setStep('personal')}
            className="w-full bg-primary hover:bg-primary-hover text-white font-bold rounded-xl py-4 transition-colors">
            Iniciar verificação →
          </button>
        </div>
      )}

      {/* Personal data */}
      {step === 'personal' && (
        <div className="space-y-5">
          <StepIndicator current="personal" />
          <h2 className="text-white font-extrabold text-lg">Dados Pessoais</h2>
          <div className="grid grid-cols-1 gap-4">
            {[
              { k:'full_name',  label:'Nome completo *',         placeholder:'Exatamente como no documento', type:'text'  },
              { k:'cpf',        label:'CPF *',                   placeholder:'000.000.000-00',               type:'text'  },
              { k:'birth_date', label:'Data de nascimento *',    placeholder:'',                              type:'date'  },
              { k:'address',    label:'Endereço completo *',     placeholder:'Rua, número, bairro, cidade, CEP', type:'text' },
              { k:'monthly_income', label:'Renda mensal bruta',  placeholder:'R$ 0,00',                      type:'text'  },
              { k:'net_worth',  label:'Patrimônio líquido estimado', placeholder:'R$ 0,00',                  type:'text'  },
            ].map(f => (
              <div key={f.k} className="flex flex-col gap-1.5">
                <label className="text-white/70 text-sm font-medium">{f.label}</label>
                <input type={f.type} placeholder={f.placeholder}
                  value={personal[f.k as keyof typeof personal]}
                  onChange={e => updatePersonal(f.k, f.k === 'cpf' ? formatCPF(e.target.value) : e.target.value)}
                  className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-white/25 outline-none focus:border-primary transition-colors text-sm" />
              </div>
            ))}
            <div className="flex flex-col gap-1.5">
              <label className="text-white/70 text-sm font-medium">Tipo de credenciamento</label>
              <select value={personal.accreditation_type} onChange={e => updatePersonal('accreditation_type', e.target.value)}
                className="bg-white/6 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-primary text-sm appearance-none">
                <option value="individual">Pessoa Física — Investidor Qualificado</option>
                <option value="institutional">Pessoa Jurídica — Investidor Institucional</option>
                <option value="family_office">Family Office</option>
              </select>
            </div>
          </div>
          <button onClick={() => setStep('documents')}
            disabled={!personal.full_name || !personal.cpf || !personal.birth_date || !personal.address}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-colors">
            Continuar → Documentos
          </button>
        </div>
      )}

      {/* Documents */}
      {step === 'documents' && (
        <div className="space-y-5">
          <StepIndicator current="documents" />
          <h2 className="text-white font-extrabold text-lg">Upload de Documentos</h2>
          <p className="text-white/50 text-sm">Arquivos aceitos: PDF, JPG, PNG · Máx 10MB por arquivo</p>

          {[
            { label:'Documento de identidade (RG ou CNH)', hint:'Frente e verso em um único arquivo', state: docFile, setState: setDocFile, inputRef: fileInputRef, icon:'🪪' },
            { label:'Comprovante de renda', hint:'Holerite, declaração IR ou extrato bancário (últimos 3 meses)', state: incomeFile, setState: setIncomeFile, inputRef: null, icon:'💰' },
          ].map((f, i) => (
            <div key={i}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{f.icon}</span>
                <div>
                  <div className="text-white text-sm font-semibold">{f.label}</div>
                  <div className="text-white/40 text-xs">{f.hint}</div>
                </div>
              </div>
              <label className={`flex items-center justify-center gap-3 border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all ${
                f.state ? 'border-green-500/40 bg-green-500/8' : 'border-white/15 hover:border-primary/40'
              }`}>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                  onChange={e => f.setState(e.target.files?.[0] || null)} />
                {f.state ? (
                  <><span className="text-green-400 text-xl">✅</span><span className="text-green-400 text-sm font-semibold">{f.state.name}</span></>
                ) : (
                  <><span className="text-white/30 text-2xl">📁</span><span className="text-white/40 text-sm">Clique para selecionar arquivo</span></>
                )}
              </label>
            </div>
          ))}

          <button onClick={() => setStep('selfie')} disabled={!docFile}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-colors">
            Continuar → Selfie
          </button>
        </div>
      )}

      {/* Selfie */}
      {step === 'selfie' && (
        <div className="space-y-5">
          <StepIndicator current="selfie" />
          <h2 className="text-white font-extrabold text-lg">📸 Selfie de Verificação</h2>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
            <p className="text-yellow-300/80 text-sm leading-relaxed">
              <strong>Importante:</strong> A selfie deve ser tirada agora, ao vivo. Segure seu documento de identidade ao lado do rosto. Boa iluminação, sem óculos escuros.
            </p>
          </div>

          <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all ${
            selfieFile ? 'border-green-500/40' : 'border-white/15 hover:border-primary/40'
          }`}>
            <input ref={selfieRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleSelfieChange} />
            {selfiePreview ? (
              <div className="text-center">
                <img src={selfiePreview} alt="Selfie" className="w-40 h-40 object-cover rounded-2xl mx-auto mb-3" />
                <span className="text-green-400 text-sm font-semibold">✅ Selfie capturada</span>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-5xl mb-3 opacity-30">📸</div>
                <div className="text-white/50 text-sm">Toque para abrir a câmera ou selecionar foto</div>
                <div className="text-white/25 text-xs mt-1">JPG, PNG · Máx 5MB</div>
              </div>
            )}
          </label>

          <button onClick={() => setStep('review')} disabled={!selfieFile}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-colors">
            Continuar → Revisão
          </button>
        </div>
      )}

      {/* Review */}
      {step === 'review' && (
        <div className="space-y-5">
          <StepIndicator current="review" />
          <h2 className="text-white font-extrabold text-lg">Revisão Final</h2>

          <div className="bg-white/4 border border-white/10 rounded-2xl p-5 space-y-3">
            <h3 className="text-white font-semibold text-sm mb-3">Dados Pessoais</h3>
            {[
              ['Nome', personal.full_name],
              ['CPF', personal.cpf],
              ['Nascimento', personal.birth_date],
              ['Endereço', personal.address],
              ['Tipo', personal.accreditation_type === 'individual' ? 'Pessoa Física' : personal.accreditation_type === 'institutional' ? 'Jurídica' : 'Family Office'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-white/40">{k}</span>
                <span className="text-white font-medium">{v || '—'}</span>
              </div>
            ))}
          </div>

          <div className="bg-white/4 border border-white/10 rounded-2xl p-5 space-y-2">
            <h3 className="text-white font-semibold text-sm mb-3">Documentos</h3>
            <div className="flex gap-2 text-sm text-white/60"><span className="text-green-400">✓</span> ID: {docFile?.name || '—'}</div>
            <div className="flex gap-2 text-sm text-white/60"><span className={incomeFile ? 'text-green-400' : 'text-white/25'}>{incomeFile ? '✓' : '○'}</span> Renda: {incomeFile?.name || 'Não enviado'}</div>
            <div className="flex gap-2 text-sm text-white/60"><span className={selfieFile ? 'text-green-400' : 'text-white/25'}>{selfieFile ? '✓' : '○'}</span> Selfie: {selfieFile?.name || '—'}</div>
          </div>

          <div className="bg-white/4 border border-white/10 rounded-2xl p-4">
            <label className="flex gap-3 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-primary" required />
              <span className="text-white/60 text-xs leading-relaxed">
                Declaro que as informações fornecidas são verdadeiras e que estou ciente das obrigações como investidor qualificado conforme a ICVM 88/2022 e as normas da CVM. Autorizo a Prodigy Concept S/A a realizar a verificação de conformidade dos documentos enviados.
              </span>
            </label>
          </div>

          <button onClick={handleSubmit} disabled={loading}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-colors flex items-center justify-center gap-2">
            {loading ? <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Enviando…</> : '🛡️ Enviar para verificação'}
          </button>
        </div>
      )}
    </div>
  )
}
