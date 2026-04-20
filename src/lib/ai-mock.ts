/**
 * Prodigy Hub — AI Mock Service
 * Simulates OpenAI/Anthropic responses with structured, realistic outputs.
 * Replace the mock functions with real API calls by setting OPENAI_API_KEY
 * or ANTHROPIC_API_KEY in .env.local and swapping the return statements.
 */
import type { MaturityScanResult, PitchDeck, CoFounderCandidate, StartupPhase } from '@/types'

// ── Simulate network latency ───────────────────────────────────────────────
const delay = (ms: number) => new Promise(res => setTimeout(res, ms))

// ── AI Maturity Scanner ────────────────────────────────────────────────────
export async function runMaturityScan(input: {
  startup_name: string
  description: string
  sector: string
  mrr: number
  users: number
  months_operating: number
}): Promise<MaturityScanResult> {
  await delay(2000) // simulate AI processing

  // Determine phase from MRR
  let phase: StartupPhase = 'ideacao'
  if (input.mrr > 50000) phase = 'scaleup'
  else if (input.mrr > 10000) phase = 'tracao'
  else if (input.mrr > 0 || input.users > 50) phase = 'mvp'

  const score = Math.min(95, Math.round(
    (input.mrr / 1000 * 2) +
    (input.users / 10) +
    (input.months_operating * 1.5) +
    30
  ))

  return {
    startup_name: input.startup_name,
    current_phase: phase,
    maturity_score: score,
    dimension_scores: {
      product:    Math.round(score * 0.9  + Math.random() * 10),
      market:     Math.round(score * 0.85 + Math.random() * 10),
      team:       Math.round(score * 0.8  + Math.random() * 15),
      traction:   input.mrr > 0 ? Math.round(score * 1.1) : 20,
      financials: input.mrr > 0 ? Math.round(score * 0.95) : 15,
    },
    benchmark_vs_portfolio: Math.round(30 + score * 0.5),
    strengths: [
      input.mrr > 0 ? `MRR de R$${input.mrr.toLocaleString('pt-BR')} demonstra tração inicial` : 'Problema bem definido com mercado endereçável claro',
      input.users > 100 ? `Base de ${input.users} usuários ativa e engajada` : 'Foco em nicho específico reduz custo de aquisição',
      `Setor ${input.sector} com crescimento acima de 25% a.a. no Brasil`,
    ],
    gaps: [
      input.mrr < 10000 ? 'MRR ainda abaixo do threshold para captação Série A (R$100k+)' : 'Expansão geográfica ainda não planejada',
      input.users < 200 ? 'Base de usuários pequena para validação estatística robusta' : 'Churn rate precisa ser monitorado mensalmente',
      'Documentação financeira para due diligence ainda incompleta',
    ],
    next_steps: [
      phase === 'ideacao' ? 'Conduza 50 entrevistas com usuários-alvo e documente os pain points com frequência e intensidade' : '',
      phase === 'mvp'     ? 'Foque em reter os primeiros 100 usuários antes de escalar aquisição — métricas de retenção D7/D30/D90' : '',
      phase === 'tracao'  ? 'Construa o playbook de vendas replicável: ICP, sequência de outreach, ciclo médio de vendas' : '',
      phase === 'scaleup' ? 'Prepare data room para captação: financeiras auditadas, cap table, projeções 3 anos' : '',
      'Agende reunião com o time Prodigy para revisão da estratégia de go-to-market',
    ].filter(Boolean),
    estimated_time_to_next_phase: phase === 'ideacao' ? '2–3 meses' : phase === 'mvp' ? '3–6 meses' : phase === 'tracao' ? '6–12 meses' : 'Já em scale-up',
  }
}

// ── Pitch AI Builder ───────────────────────────────────────────────────────
export async function buildPitchDeck(input: {
  startup_name: string
  problem: string
  solution: string
  market: string
  business_model: string
  traction?: string
  team?: string
}): Promise<PitchDeck> {
  await delay(2500)

  return {
    startup_name: input.startup_name,
    generated_at: new Date().toISOString(),
    slides: [
      {
        title: '🎯 O Problema',
        content: input.problem,
        talking_points: [
          'Quantifique a dor: quantas pessoas sofrem com isso? Com que frequência?',
          'Mostre dados reais — pesquisas, entrevistas, matérias de jornal',
          'Crie empatia: conte uma história real de um usuário afetado',
        ],
      },
      {
        title: '💡 Nossa Solução',
        content: input.solution,
        talking_points: [
          'Demonstre a solução em 60 segundos — produto > palavras',
          'Explique o diferencial competitivo em uma frase',
          `Por que ${input.startup_name}? Por que agora?`,
        ],
      },
      {
        title: '📊 Mercado Total Endereçável',
        content: `Mercado-alvo: ${input.market}`,
        talking_points: [
          'TAM (Total) → SAM (Segmento) → SOM (Alvo realista em 3 anos)',
          'Use fontes confiáveis: IBGE, SEBRAE, relatórios setoriais',
          'Mostre que o mercado é grande o suficiente e está em crescimento',
        ],
      },
      {
        title: '💰 Modelo de Negócio',
        content: input.business_model,
        talking_points: [
          'Como você ganha dinheiro? Seja preciso — assinatura, comissão, licença?',
          'Qual é o ticket médio? CAC? LTV? Payback period?',
          'Mostre uma projeção de receita para 12/24/36 meses',
        ],
      },
      ...(input.traction ? [{
        title: '📈 Tração',
        content: input.traction,
        talking_points: [
          'Números são tudo — MRR, usuários ativos, NPS, taxa de retenção',
          'Mostre a curva de crescimento mês a mês',
          'Destaque a métrica mais impressionante em destaque visual',
        ],
      }] : []),
      {
        title: '👥 Time',
        content: input.team || `Time fundador da ${input.startup_name}`,
        talking_points: [
          'Por que vocês são as pessoas certas para resolver este problema?',
          'Experiências relevantes, not: cargos genéricos',
          'Identifique lacunas e mostre que você sabe preencher',
        ],
      },
      {
        title: '🚀 O Pedido',
        content: `${input.startup_name} está levantando capital para acelerar crescimento`,
        talking_points: [
          'Quanto você está captando? Em qual valuation?',
          'Para onde vai o dinheiro? (marketing 40%, tech 35%, time 25%)',
          'Qual é o milestone que você vai atingir com este round?',
          'Qual é o prazo de runway que isso garante?',
        ],
      },
    ],
  }
}

// ── Co-Founder Matching ───────────────────────────────────────────────────
export async function findCoFounders(input: {
  user_skills: string[]
  seeking_skills: string[]
  sector: string
  location: string
  stage: string
}): Promise<CoFounderCandidate[]> {
  await delay(1800)

  // Simulated candidates (in production, query profiles + compute embeddings)
  const candidates: CoFounderCandidate[] = [
    {
      profile_id: 'c1', full_name: 'Marina Ferreira', location: 'Brasília, DF',
      skills: ['Growth Marketing', 'SEO', 'Paid Media', 'CRM', 'Analytics'],
      experience_years: 6, sector_focus: ['SaaS', 'Fintech', 'EdTech'],
      compatibility_score: 94,
      match_reasons: ['Skills complementares à sua stack técnica', 'Mesmo setor-foco', 'Brasília/DF — encontros presenciais possíveis'],
    },
    {
      profile_id: 'c2', full_name: 'Bruno Cavalcante', location: 'Brasília, DF',
      skills: ['Vendas B2B', 'Produto', 'UX/UI', 'Scrum', 'Go-to-Market'],
      experience_years: 8, sector_focus: ['B2B SaaS', 'Agritech', 'Govtech'],
      compatibility_score: 87,
      match_reasons: ['Experiência em vendas B2B complementa perfil técnico', '8 anos de mercado', 'Portfolio diversificado'],
    },
    {
      profile_id: 'c3', full_name: 'Júlia Nascimento', location: 'Brasília, DF',
      skills: ['Finanças', 'CFO as a Service', 'M&A', 'Modelagem Financeira'],
      experience_years: 10, sector_focus: ['Fintech', 'SaaS', 'Healthtech'],
      compatibility_score: 79,
      match_reasons: ['Background financeiro fortalece estrutura para captação', 'Experiência em M&A para futuras aquisições'],
    },
  ]

  // Filter by sector relevance
  return candidates.filter(c =>
    c.sector_focus.some(s => s.toLowerCase().includes(input.sector.toLowerCase()) || input.sector.toLowerCase().includes(s.toLowerCase()))
      ? true
      : c.compatibility_score > 80
  )
}
