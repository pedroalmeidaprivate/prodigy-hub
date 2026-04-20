// ─────────────────────────────────────────────────────────────────────────────
//  Prodigy Hub — Shared TypeScript types
// ─────────────────────────────────────────────────────────────────────────────

export type UserRole = 'founder' | 'creator' | 'community' | 'investor'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  bio?: string
  location?: string
  linkedin_url?: string
  phone?: string
  two_fa_enabled: boolean
  two_fa_secret?: string
  kyc_status?: 'pending' | 'submitted' | 'approved' | 'rejected'
  points: number            // community gamification
  created_at: string
  updated_at: string
}

// ── Founder ───────────────────────────────────────────────────────────────────

export type StartupPhase = 'ideacao' | 'mvp' | 'tracao' | 'scaleup'

export interface Startup {
  id: string
  founder_id: string
  name: string
  description: string
  sector: string
  phase: StartupPhase
  logo_url?: string
  website_url?: string
  mrr: number
  arr: number
  cac: number
  churn_rate: number
  created_at: string
}

export interface KanbanItem {
  id: string
  startup_id: string
  title: string
  description?: string
  phase: StartupPhase
  priority: 'low' | 'medium' | 'high'
  due_date?: string
  assignee_id?: string
  order_index: number
  created_at: string
}

export interface Milestone {
  id: string
  startup_id: string
  title: string
  description?: string
  target_date: string
  completed_at?: string
  status: 'pending' | 'in_progress' | 'completed' | 'delayed'
}

// ── Creator ───────────────────────────────────────────────────────────────────

export interface Project {
  id: string
  creator_id: string
  title: string
  description: string
  sector: string
  stage: 'idea' | 'concept' | 'prototype' | 'applying'
  files: ProjectFile[]
  pitch_deck_url?: string
  submitted_to_prodigy: boolean
  submission_status?: 'pending' | 'reviewing' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

export interface ProjectFile {
  id: string
  project_id: string
  name: string
  url: string
  type: string
  size: number
  version: number
  created_at: string
}

export interface CoFounderMatch {
  id: string
  requester_id: string
  matched_profile: Profile
  score: number
  matching_skills: string[]
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

// ── Community ─────────────────────────────────────────────────────────────────

export interface Post {
  id: string
  author_id: string
  author?: Profile
  content: string
  category: string
  is_success_story: boolean
  reactions: PostReaction[]
  comments_count: number
  points_awarded: number
  created_at: string
}

export interface PostReaction {
  user_id: string
  emoji: string
}

// ── Investor ──────────────────────────────────────────────────────────────────

export interface InvestorProfile {
  id: string
  profile_id: string
  kyc_status: 'pending' | 'submitted' | 'approved' | 'rejected'
  kyc_submitted_at?: string
  kyc_approved_at?: string
  investment_limit: number
  total_invested: number
  accreditation_type: 'individual' | 'institutional' | 'family_office'
}

export interface Deal {
  id: string
  startup: Startup
  stage: string
  sector: string
  target_raise: number
  current_raise: number
  valuation: number
  equity_offered: number
  min_ticket: number
  description: string
  esg_score?: number
  close_date: string
  status: 'open' | 'closing' | 'closed'
  created_at: string
}

export interface Investment {
  id: string
  investor_id: string
  deal_id: string
  deal?: Deal
  amount: number
  equity_percentage: number
  status: 'pending' | 'signed' | 'paid' | 'active'
  signed_at?: string
  document_url?: string
  created_at: string
}

export interface CapTableEntry {
  name: string
  role: string
  equity_percentage: number
  investment_amount: number
  type: 'founder' | 'investor' | 'employee'
}

// ── KYC ───────────────────────────────────────────────────────────────────────

export interface KycSubmission {
  id: string
  investor_id: string
  full_name: string
  cpf: string
  birth_date: string
  address: string
  income_proof_url?: string
  id_document_url?: string
  selfie_url?: string
  status: 'pending' | 'submitted' | 'approved' | 'rejected'
  rejection_reason?: string
  submitted_at?: string
  reviewed_at?: string
}

// ── AI ────────────────────────────────────────────────────────────────────────

export interface MaturityScanResult {
  startup_name: string
  current_phase: StartupPhase
  maturity_score: number          // 0–100
  dimension_scores: {
    product: number
    market: number
    team: number
    traction: number
    financials: number
  }
  benchmark_vs_portfolio: number  // percentile
  strengths: string[]
  gaps: string[]
  next_steps: string[]
  estimated_time_to_next_phase: string
}

export interface PitchDeck {
  startup_name: string
  slides: PitchSlide[]
  generated_at: string
}

export interface PitchSlide {
  title: string
  content: string
  talking_points: string[]
}

export interface CoFounderCandidate {
  profile_id: string
  full_name: string
  avatar_url?: string
  location: string
  skills: string[]
  experience_years: number
  sector_focus: string[]
  compatibility_score: number
  match_reasons: string[]
}

// ── Waitlist ──────────────────────────────────────────────────────────────────

export interface WaitlistEntry {
  id: string
  email: string
  role: UserRole
  name?: string
  created_at: string
}
