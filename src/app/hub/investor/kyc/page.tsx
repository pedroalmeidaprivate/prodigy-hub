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
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-[11px] font-semibold transition-colors ${
            i < idx   ? 'border-success/30 bg-success/8 text-success' :
            i === idx ? 'border-accent-border bg-accent-dim text-accent' :
                        'border-line bg-elevated text-lo'
          }`}>
            {i < idx
              ? <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 5l2.5 2.5 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              : <span className="font-mono text-[10px]">{i + 1}</span>
            }
            <span className="hidden sm:block">{s.label}</span>
          </div>
          {i < STEPS.length - 1 && <div className="w-4 h-px bg-line" />}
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
        id_document_url:  docFile    ? `kyc-documents/${user.id}/id-${docFile.name}`    : null,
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

  /* ── Submitted ── */
  if (step === 'submitted') return (
    <div className="max-w-md mx-auto p-6 mt-16 animate-fade-in">
      <div className="card p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-success/10 border border-success/30 flex items-center justify-center mx-auto mb-5">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 10l5 5 9-9" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="text-hi text-[18px] font-semibold mb-2">KYC submetido</h1>
        <p className="text-mid text-[13px] leading-relaxed mb-6">
          Sua documentação foi enviada. Nossa equipe de compliance fará a análise em até 2 dias úteis.
        </p>
        <div className="text-left space-y-2 mb-6">
          {[
            { label: 'Dados pessoais verificados', done: true  },
            { label: 'Documentos enviados',         done: true  },
            { label: 'Selfie capturada',             done: true  },
            { label: 'Análise de compliance (2 dias úteis)', done: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2.5 text-[13px]">
              <span className={item.done ? 'text-success' : 'text-warning'}>
                {item.done ? '·' : '○'}
              </span>
              <span className={item.done ? 'text-mid' : 'text-lo'}>{item.label}</span>
            </div>
          ))}
        </div>
        <p className="text-lo text-[11px]">Processo conforme ICVM 88/2022 e normas CVM.</p>
        <Link href="/hub/investor" className="btn-ghost text-[13px] py-1.5 px-4 mt-4 inline-flex">
          ← Voltar ao portfólio
        </Link>
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto p-6 animate-fade-in">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-hi text-xl font-semibold">Verificação KYC</h1>
        <p className="text-lo text-[13px] mt-1">Processo obrigatório conforme regulação CVM — 100% digital</p>
      </div>

      {/* Intro */}
      {step === 'intro' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-hi text-[14px] font-semibold mb-2">O que é o KYC?</h2>
            <p className="text-mid text-[13px] leading-relaxed">
              KYC (<em>Know Your Customer</em>) é a verificação de identidade obrigatória pela CVM para investidores
              qualificados. Garante a segurança das transações e a conformidade legal da plataforma.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { value: '~10 min',     label: 'Tempo médio'           },
              { value: 'AES-256',     label: 'Criptografia'          },
              { value: 'ICVM 88/22',  label: 'Regulação CVM'         },
              { value: '2 dias úteis', label: 'Análise de compliance' },
            ].map(item => (
              <div key={item.value} className="card p-4">
                <div className="text-hi text-[15px] font-semibold">{item.value}</div>
                <div className="text-lo text-[11px] mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="card p-5">
            <div className="label mb-3">Documentos necessários</div>
            <ul className="space-y-2">
              {[
                'Documento de identidade (RG ou CNH) — frente e verso',
                'Comprovante de renda (holerite, IR ou extratos dos últimos 3 meses)',
                'Selfie ao vivo com o documento em mãos',
                'Comprovante de residência (últimos 90 dias)',
              ].map((d, i) => (
                <li key={i} className="flex gap-2 text-mid text-[13px]">
                  <span className="text-accent mt-0.5 flex-shrink-0">›</span>{d}
                </li>
              ))}
            </ul>
          </div>

          <button onClick={() => setStep('personal')} className="btn-primary w-full py-2.5">
            Iniciar verificação →
          </button>
        </div>
      )}

      {/* Personal */}
      {step === 'personal' && (
        <div className="space-y-5">
          <StepBar current="personal" />
          <h2 className="text-hi text-[15px] font-semibold">Dados pessoais</h2>
          <div className="space-y-4">
            {[
              { k: 'full_name',      label: 'Nome completo',             type: 'text', placeholder: 'Exatamente como no documento'       },
              { k: 'cpf',            label: 'CPF',                       type: 'text', placeholder: '000.000.000-00'                     },
              { k: 'birth_date',     label: 'Data de nascimento',        type: 'date', placeholder: ''                                   },
              { k: 'address',        label: 'Endereço completo',         type: 'text', placeholder: 'Rua, número, bairro, cidade, CEP'   },
              { k: 'monthly_income', label: 'Renda mensal bruta',        type: 'text', placeholder: 'R$ 0,00'                            },
              { k: 'net_worth',      label: 'Patrimônio líquido estimado', type: 'text', placeholder: 'R$ 0,00'                         },
            ].map(f => (
              <div key={f.k}>
                <label className="block text-[12px] font-medium text-mid mb-1.5">{f.label}</label>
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
              <label className="block text-[12px] font-medium text-mid mb-1.5">Tipo de credenciamento</label>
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
            className="btn-primary w-full py-2.5"
          >
            Continuar → Documentos
          </button>
        </div>
      )}

      {/* Documents */}
      {step === 'documents' && (
        <div className="space-y-5">
          <StepBar current="documents" />
          <h2 className="text-hi text-[15px] font-semibold">Upload de documentos</h2>
          <p className="text-lo text-[12px]">Aceitos: PDF, JPG, PNG · Máx 10 MB por arquivo</p>

          {[
            { label: 'Documento de identidade (RG ou CNH)', hint: 'Frente e verso em um único arquivo', state: docFile, setState: setDocFile },
            { label: 'Comprovante de renda', hint: 'Holerite, IR ou extrato bancário (últimos 3 meses)', state: incomeFile, setState: setIncomeFile },
          ].map((f, i) => (
            <div key={i}>
              <div className="mb-2">
                <p className="text-hi text-[13px] font-medium">{f.label}</p>
                <p className="text-lo text-[11px]">{f.hint}</p>
              </div>
              <label className={`flex items-center justify-center gap-3 border rounded-md p-5 cursor-pointer transition-colors ${
                f.state
                  ? 'border-success/30 bg-success/5'
                  : 'border-dashed border-line hover:border-lo'
              }`}>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                  onChange={e => f.setState(e.target.files?.[0] || null)} />
                {f.state ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-success flex-shrink-0">
                      <path d="M1.5 7l3.5 3.5 7.5-7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-success text-[12px] font-medium">{f.state.name}</span>
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-lo flex-shrink-0">
                      <path d="M8 10V3M5 6l3-3 3 3M2 13h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-lo text-[12px]">Clique para selecionar arquivo</span>
                  </>
                )}
              </label>
            </div>
          ))}

          <button onClick={() => setStep('selfie')} disabled={!docFile} className="btn-primary w-full py-2.5">
            Continuar → Selfie
          </button>
        </div>
      )}

      {/* Selfie */}
      {step === 'selfie' && (
        <div className="space-y-5">
          <StepBar current="selfie" />
          <h2 className="text-hi text-[15px] font-semibold">Selfie de verificação</h2>
          <div className="card p-4 border-warning/25 bg-warning/5">
            <p className="text-mid text-[13px] leading-relaxed">
              <span className="text-warning font-semibold">Importante:</span> A selfie deve ser tirada ao vivo agora.
              Segure seu documento ao lado do rosto. Boa iluminação, sem óculos escuros.
            </p>
          </div>

          <label className={`flex flex-col items-center justify-center border rounded-md p-8 cursor-pointer transition-colors ${
            selfieFile ? 'border-success/30 bg-success/5' : 'border-dashed border-line hover:border-lo'
          }`}>
            <input ref={selfieRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleSelfieChange} />
            {selfiePreview ? (
              <div className="text-center">
                <img src={selfiePreview} alt="Selfie" className="w-32 h-32 object-cover rounded-full mx-auto mb-3 border border-success/30" />
                <span className="text-success text-[12px] font-medium">Selfie capturada</span>
              </div>
            ) : (
              <div className="text-center">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-lo mx-auto mb-3">
                  <circle cx="16" cy="13" r="5" stroke="currentColor" strokeWidth="1.4"/>
                  <path d="M4 27c0-6.627 5.373-12 12-12s12 5.373 12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                <p className="text-lo text-[12px]">Toque para abrir a câmera ou selecionar foto</p>
                <p className="text-lo text-[11px] mt-1">JPG, PNG · Máx 5 MB</p>
              </div>
            )}
          </label>

          <button onClick={() => setStep('review')} disabled={!selfieFile} className="btn-primary w-full py-2.5">
            Continuar → Revisão
          </button>
        </div>
      )}

      {/* Review */}
      {step === 'review' && (
        <div className="space-y-5">
          <StepBar current="review" />
          <h2 className="text-hi text-[15px] font-semibold">Revisão final</h2>

          <div className="card divide-y divide-line">
            <div className="px-5 py-3">
              <div className="label mb-3">Dados pessoais</div>
              <div className="space-y-2">
                {[
                  ['Nome',       personal.full_name],
                  ['CPF',        personal.cpf],
                  ['Nascimento', personal.birth_date],
                  ['Endereço',   personal.address],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-[13px]">
                    <span className="text-lo">{k}</span>
                    <span className="text-hi font-medium">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-3">
              <div className="label mb-3">Documentos</div>
              <div className="space-y-1.5">
                {[
                  { label: 'Identidade', file: docFile, required: true  },
                  { label: 'Renda',      file: incomeFile, required: false },
                  { label: 'Selfie',     file: selfieFile, required: true  },
                ].map(d => (
                  <div key={d.label} className="flex items-center gap-2 text-[12px]">
                    <span className={d.file ? 'text-success' : 'text-lo'}>·</span>
                    <span className="text-mid">{d.label}:</span>
                    <span className={d.file ? 'text-hi' : 'text-lo'}>{d.file?.name || (d.required ? 'Não enviado' : 'Opcional')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <label className="flex gap-3 cursor-pointer">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5" />
            <span className="text-mid text-[12px] leading-relaxed">
              Declaro que as informações são verdadeiras e estou ciente das obrigações como investidor qualificado
              conforme a ICVM 88/2022. Autorizo a Prodigy Concept S/A a verificar os documentos enviados.
            </span>
          </label>

          <button onClick={handleSubmit} disabled={loading || !agreed} className="btn-primary w-full py-2.5">
            {loading
              ? <><span className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" />Enviando…</>
              : 'Enviar para verificação'}
          </button>
        </div>
      )}
    </div>
  )
}
