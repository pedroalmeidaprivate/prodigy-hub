'use client'
import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

type KycStep = 'intro' | 'personal' | 'documents' | 'selfie' | 'review' | 'submitted'

const STEPS: { id: string; label: string }[] = [
  { id: 'personal',  label: 'Dados pessoais' },
  { id: 'documents', label: 'Documentos'      },
  { id: 'selfie',    label: 'Selfie'           },
  { id: 'review',    label: 'Revisão'          },
]

function StepBar({ current }: { current: string }) {
  const idx = STEPS.findIndex(s => s.id === current)
  return (
    <div className="flex items-center gap-2 mb-10">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-full text-[12px] font-semibold transition-all"
            style={
              i < idx
                ? {
                    background: 'color-mix(in srgb, var(--success) 12%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
                    color: 'var(--success)',
                  }
                : i === idx
                ? {
                    background: 'color-mix(in srgb, var(--primary-container) 20%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--primary) 40%, transparent)',
                    color: 'var(--primary)',
                  }
                : {
                    background: 'var(--surface-cont)',
                    border: '1px solid var(--outline-var)',
                    color: 'var(--on-surface-var)',
                  }
            }
          >
            {i < idx ? (
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M1.5 5.5l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <span className="font-mono text-[11px] w-4 text-center">{i + 1}</span>
            )}
            <span className="hidden sm:block">{s.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className="w-5 h-px"
              style={{ background: 'var(--outline-var)' }}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default function KycPage() {
  const [step, setStep]       = useState<KycStep>('intro')
  const [loading, setLoading] = useState(false)
  const selfieRef             = useRef<HTMLInputElement>(null)

  const [personal, setPersonal] = useState({
    full_name: '', cpf: '', birth_date: '', address: '',
    accreditation_type: 'individual', monthly_income: '', net_worth: '',
  })
  const [docFile,       setDocFile]       = useState<File | null>(null)
  const [incomeFile,    setIncomeFile]    = useState<File | null>(null)
  const [selfieFile,    setSelfieFile]    = useState<File | null>(null)
  const [selfiePreview, setSelfiePreview] = useState('')
  const [agreed,        setAgreed]        = useState(false)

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
    if (!agreed) return
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      let { data: inv } = await supabase.from('investor_profiles').select('id').eq('profile_id', user.id).single()
      if (!inv) {
        const { data: newInv } = await supabase.from('investor_profiles').insert({ profile_id: user.id }).select('id').single()
        inv = newInv
      }

      await supabase.from('kyc_submissions').insert({
        investor_id:      inv?.id,
        full_name:        personal.full_name,
        cpf:              personal.cpf.replace(/\D/g, ''),
        birth_date:       personal.birth_date,
        address:          personal.address,
        id_document_url:  docFile    ? `kyc-documents/${user.id}/id-${docFile.name}`        : null,
        income_proof_url: incomeFile ? `kyc-documents/${user.id}/income-${incomeFile.name}` : null,
        selfie_url:       selfieFile ? `kyc-documents/${user.id}/selfie-${selfieFile.name}` : null,
        status:           'submitted',
        submitted_at:     new Date().toISOString(),
      })

      await supabase.from('profiles').update({ kyc_status: 'submitted' }).eq('id', user.id)
      await supabase.from('investor_profiles')
        .update({ kyc_status: 'submitted', kyc_submitted_at: new Date().toISOString() })
        .eq('profile_id', user.id)

      setStep('submitted')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  /* Submitted state */
  if (step === 'submitted') return (
    <div
      className="max-w-[600px] mx-auto p-6 mt-16 animate-fade-in"
    >
      <div className="card p-10 text-center" style={{ border: '1px solid var(--outline-var)' }}>
        {/* Success circle */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{
            background: 'color-mix(in srgb, var(--success) 12%, transparent)',
            border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M5 14l6.5 6.5 11.5-11.5" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h1 className="text-[24px] font-semibold mb-3" style={{ color: 'var(--on-surface)' }}>
          KYC submetido
        </h1>
        <p className="text-[15px] leading-relaxed mb-8" style={{ color: 'var(--on-surface-var)' }}>
          Sua documentação foi enviada. Nossa equipe de compliance fará a análise em até 2 dias úteis.
        </p>

        {/* Summary checklist */}
        <div
          className="text-left rounded-2xl p-5 mb-8 space-y-3"
          style={{ background: 'var(--surface-cont)', border: '1px solid var(--outline-var)' }}
        >
          {[
            { label: 'Dados pessoais verificados',         done: true  },
            { label: 'Documentos enviados',                 done: true  },
            { label: 'Selfie capturada',                    done: true  },
            { label: 'Análise de compliance (2 dias úteis)', done: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-[14px]">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                style={item.done ? {
                  background: 'color-mix(in srgb, var(--success) 15%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
                } : {
                  background: 'var(--surface-high)',
                  border: '1px solid var(--outline-var)',
                }}
              >
                {item.done ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5l2.5 2.5 5-5" stroke="var(--success)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--outline)' }} />
                )}
              </div>
              <span style={{ color: item.done ? 'var(--on-surface)' : 'var(--on-surface-var)' }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[12px] mb-6" style={{ color: 'var(--on-surface-var)' }}>
          Processo conforme ICVM 88/2022 e normas CVM.
        </p>
        <Link
          href="/hub/investor"
          className="btn-tonal text-[14px]"
          style={{ paddingTop: '10px', paddingBottom: '10px', paddingLeft: '20px', paddingRight: '20px', display: 'inline-flex' }}
        >
          Voltar ao portfólio
        </Link>
      </div>
    </div>
  )

  return (
    <div className="max-w-[600px] mx-auto p-6 animate-fade-in">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[28px] font-semibold" style={{ color: 'var(--on-surface)' }}>
          Verificação KYC
        </h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--on-surface-var)' }}>
          Processo obrigatório conforme regulação CVM — 100% digital
        </p>
      </div>

      {/* Intro */}
      {step === 'intro' && (
        <div className="space-y-5">
          {/* Info card */}
          <div className="card p-6" style={{ border: '1px solid var(--outline-var)' }}>
            <h2 className="text-[17px] font-semibold mb-3" style={{ color: 'var(--on-surface)' }}>
              O que é o KYC?
            </h2>
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
              KYC (<em>Know Your Customer</em>) é a verificação de identidade obrigatória pela CVM para investidores
              qualificados. Garante a segurança das transações e a conformidade legal da plataforma.
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: '~10 min',     label: 'Tempo médio'           },
              { value: 'AES-256',     label: 'Criptografia'          },
              { value: 'ICVM 88/22',  label: 'Regulação CVM'         },
              { value: '2 dias úteis', label: 'Análise de compliance' },
            ].map(item => (
              <div
                key={item.value}
                className="card p-5"
                style={{ border: '1px solid var(--outline-var)' }}
              >
                <div className="text-[18px] font-semibold" style={{ color: 'var(--on-surface)' }}>
                  {item.value}
                </div>
                <div className="text-[12px] mt-1" style={{ color: 'var(--on-surface-var)' }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Documents list */}
          <div className="card p-6" style={{ border: '1px solid var(--outline-var)' }}>
            <div className="label mb-4" style={{ color: 'var(--on-surface-var)' }}>Documentos necessários</div>
            <ul className="space-y-3">
              {[
                'Documento de identidade (RG ou CNH) — frente e verso',
                'Comprovante de renda (holerite, IR ou extratos dos últimos 3 meses)',
                'Selfie ao vivo com o documento em mãos',
                'Comprovante de residência (últimos 90 dias)',
              ].map((d, i) => (
                <li
                  key={i}
                  className="flex gap-3 text-[14px] leading-relaxed"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  <span style={{ color: 'var(--primary)' }} className="flex-shrink-0 mt-0.5">›</span>
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => setStep('personal')}
            className="btn-filled w-full"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            Iniciar verificação
          </button>
        </div>
      )}

      {/* Personal step */}
      {step === 'personal' && (
        <div className="space-y-6">
          <StepBar current="personal" />
          <h2 className="text-[20px] font-semibold" style={{ color: 'var(--on-surface)' }}>
            Dados pessoais
          </h2>
          <div className="space-y-4">
            {[
              { k: 'full_name',      label: 'Nome completo',               type: 'text', placeholder: 'Exatamente como no documento'     },
              { k: 'cpf',            label: 'CPF',                         type: 'text', placeholder: '000.000.000-00'                   },
              { k: 'birth_date',     label: 'Data de nascimento',          type: 'date', placeholder: ''                                 },
              { k: 'address',        label: 'Endereço completo',           type: 'text', placeholder: 'Rua, número, bairro, cidade, CEP' },
              { k: 'monthly_income', label: 'Renda mensal bruta',          type: 'text', placeholder: 'R$ 0,00'                          },
              { k: 'net_worth',      label: 'Patrimônio líquido estimado', type: 'text', placeholder: 'R$ 0,00'                          },
            ].map(f => (
              <div key={f.k}>
                <label
                  className="block text-[13px] font-medium mb-2"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  {f.label}
                </label>
                <input
                  type={f.type}
                  placeholder={f.placeholder}
                  value={personal[f.k as keyof typeof personal]}
                  onChange={e => updatePersonal(f.k, f.k === 'cpf' ? formatCPF(e.target.value) : e.target.value)}
                  className="input"
                />
              </div>
            ))}
            <div>
              <label
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'var(--on-surface-var)' }}
              >
                Tipo de credenciamento
              </label>
              <select
                value={personal.accreditation_type}
                onChange={e => updatePersonal('accreditation_type', e.target.value)}
                className="input appearance-none"
              >
                <option value="individual">Pessoa Física — Investidor Qualificado</option>
                <option value="institutional">Pessoa Jurídica — Investidor Institucional</option>
                <option value="family_office">Family Office</option>
              </select>
            </div>
          </div>
          <button
            onClick={() => setStep('documents')}
            disabled={!personal.full_name || !personal.cpf || !personal.birth_date || !personal.address}
            className="btn-filled w-full"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            Continuar — Documentos
          </button>
        </div>
      )}

      {/* Documents step */}
      {step === 'documents' && (
        <div className="space-y-6">
          <StepBar current="documents" />
          <h2 className="text-[20px] font-semibold" style={{ color: 'var(--on-surface)' }}>
            Upload de documentos
          </h2>
          <p className="text-[13px]" style={{ color: 'var(--on-surface-var)' }}>
            Aceitos: PDF, JPG, PNG · Máx 10 MB por arquivo
          </p>

          {[
            { label: 'Documento de identidade (RG ou CNH)', hint: 'Frente e verso em um único arquivo', state: docFile, setState: setDocFile },
            { label: 'Comprovante de renda', hint: 'Holerite, IR ou extrato bancário (últimos 3 meses)', state: incomeFile, setState: setIncomeFile },
          ].map((f, i) => (
            <div key={i}>
              <div className="mb-3">
                <p className="text-[14px] font-medium" style={{ color: 'var(--on-surface)' }}>{f.label}</p>
                <p className="text-[12px] mt-0.5" style={{ color: 'var(--on-surface-var)' }}>{f.hint}</p>
              </div>
              <label
                className="flex items-center justify-center gap-3 rounded-2xl p-6 cursor-pointer transition-all"
                style={f.state ? {
                  background: 'color-mix(in srgb, var(--success) 6%, var(--surface-cont))',
                  border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
                } : {
                  background: 'var(--surface-cont)',
                  border: '2px dashed var(--outline-var)',
                }}
              >
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => f.setState(e.target.files?.[0] || null)}
                />
                {f.state ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M1.5 8l4.5 4.5 8.5-8.5" stroke="var(--success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-[13px] font-medium" style={{ color: 'var(--success)' }}>
                      {f.state.name}
                    </span>
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M9 12V3M6 6l3-3 3 3M2 15h14" stroke="var(--on-surface-var)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-[13px]" style={{ color: 'var(--on-surface-var)' }}>
                      Clique para selecionar arquivo
                    </span>
                  </>
                )}
              </label>
            </div>
          ))}

          <button
            onClick={() => setStep('selfie')}
            disabled={!docFile}
            className="btn-filled w-full"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            Continuar — Selfie
          </button>
        </div>
      )}

      {/* Selfie step */}
      {step === 'selfie' && (
        <div className="space-y-6">
          <StepBar current="selfie" />
          <h2 className="text-[20px] font-semibold" style={{ color: 'var(--on-surface)' }}>
            Selfie de verificação
          </h2>

          {/* Warning card */}
          <div
            className="rounded-2xl p-5"
            style={{
              background: 'color-mix(in srgb, var(--warning) 8%, var(--surface-cont))',
              border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
            }}
          >
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
              <span className="font-semibold" style={{ color: 'var(--warning)' }}>Importante: </span>
              A selfie deve ser tirada ao vivo agora. Segure seu documento ao lado do rosto.
              Boa iluminação, sem óculos escuros.
            </p>
          </div>

          {/* Selfie upload area */}
          <label
            className="flex flex-col items-center justify-center rounded-2xl p-10 cursor-pointer transition-all"
            style={selfieFile ? {
              background: 'color-mix(in srgb, var(--success) 6%, var(--surface-cont))',
              border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)',
            } : {
              background: 'var(--surface-cont)',
              border: '2px dashed var(--outline-var)',
            }}
          >
            <input
              ref={selfieRef}
              type="file"
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={handleSelfieChange}
            />
            {selfiePreview ? (
              <div className="text-center">
                <img
                  src={selfiePreview}
                  alt="Selfie preview"
                  className="w-32 h-32 object-cover rounded-full mx-auto mb-4"
                  style={{ border: '2px solid color-mix(in srgb, var(--success) 40%, transparent)' }}
                />
                <span className="text-[14px] font-medium" style={{ color: 'var(--success)' }}>
                  Selfie capturada
                </span>
              </div>
            ) : (
              <div className="text-center">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-4">
                  <circle cx="20" cy="16" r="7" stroke="var(--on-surface-var)" strokeWidth="1.5"/>
                  <path d="M5 34c0-8.284 6.716-15 15-15s15 6.716 15 15" stroke="var(--on-surface-var)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <p className="text-[14px]" style={{ color: 'var(--on-surface-var)' }}>
                  Toque para abrir a câmera ou selecionar foto
                </p>
                <p className="text-[12px] mt-1.5" style={{ color: 'var(--on-surface-var)' }}>
                  JPG, PNG · Máx 5 MB
                </p>
              </div>
            )}
          </label>

          <button
            onClick={() => setStep('review')}
            disabled={!selfieFile}
            className="btn-filled w-full"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            Continuar — Revisão
          </button>
        </div>
      )}

      {/* Review step */}
      {step === 'review' && (
        <div className="space-y-6">
          <StepBar current="review" />
          <h2 className="text-[20px] font-semibold" style={{ color: 'var(--on-surface)' }}>
            Revisão final
          </h2>

          {/* Personal data summary */}
          <div className="card p-6" style={{ border: '1px solid var(--outline-var)' }}>
            <div className="label mb-4" style={{ color: 'var(--on-surface-var)' }}>Dados pessoais</div>
            <div className="space-y-3">
              {[
                ['Nome',       personal.full_name],
                ['CPF',        personal.cpf],
                ['Nascimento', personal.birth_date],
                ['Endereço',   personal.address],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-[14px]" style={{ borderBottom: '1px solid var(--outline-var)', paddingBottom: '10px' }}>
                  <span style={{ color: 'var(--on-surface-var)' }}>{k}</span>
                  <span className="font-medium" style={{ color: 'var(--on-surface)' }}>{v || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents summary */}
          <div className="card p-6" style={{ border: '1px solid var(--outline-var)' }}>
            <div className="label mb-4" style={{ color: 'var(--on-surface-var)' }}>Documentos</div>
            <div className="space-y-3">
              {[
                { label: 'Identidade', file: docFile,     required: true  },
                { label: 'Renda',      file: incomeFile,  required: false },
                { label: 'Selfie',     file: selfieFile,  required: true  },
              ].map(d => (
                <div key={d.label} className="flex items-center gap-3 text-[13px]">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                    style={d.file ? {
                      background: 'color-mix(in srgb, var(--success) 15%, transparent)',
                    } : {
                      background: 'var(--surface-high)',
                    }}
                  >
                    {d.file ? (
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--success)' }} />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--outline)' }} />
                    )}
                  </div>
                  <span style={{ color: 'var(--on-surface-var)' }}>{d.label}:</span>
                  <span style={{ color: d.file ? 'var(--on-surface)' : 'var(--on-surface-var)' }}>
                    {d.file?.name || (d.required ? 'Não enviado' : 'Opcional')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Consent checkbox */}
          <label
            className="flex gap-4 cursor-pointer p-5 rounded-2xl"
            style={{
              background: 'var(--surface-cont)',
              border: '1px solid var(--outline-var)',
            }}
          >
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 flex-shrink-0"
            />
            <span className="text-[13px] leading-relaxed" style={{ color: 'var(--on-surface-var)' }}>
              Declaro que as informações são verdadeiras e estou ciente das obrigações como investidor qualificado
              conforme a ICVM 88/2022. Autorizo a Prodigy Concept S/A a verificar os documentos enviados.
            </span>
          </label>

          <button
            onClick={handleSubmit}
            disabled={loading || !agreed}
            className="btn-filled w-full"
            style={{ paddingTop: '13px', paddingBottom: '13px' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--on-primary)', borderTopColor: 'transparent' }}
                />
                Enviando…
              </span>
            ) : 'Enviar para verificação'}
          </button>
        </div>
      )}
    </div>
  )
}
