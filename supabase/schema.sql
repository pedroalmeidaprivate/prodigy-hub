-- ═══════════════════════════════════════════════════════════════════════════
--  Prodigy Hub — Supabase Database Schema
--  Run this in: Supabase Dashboard → SQL Editor → Run
-- ═══════════════════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. PROFILES ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           TEXT NOT NULL,
  full_name       TEXT,
  role            TEXT NOT NULL CHECK (role IN ('founder','creator','community','investor')),
  avatar_url      TEXT,
  bio             TEXT,
  location        TEXT DEFAULT 'Brasília, DF',
  linkedin_url    TEXT,
  phone           TEXT,
  two_fa_enabled  BOOLEAN DEFAULT FALSE,
  two_fa_secret   TEXT,
  kyc_status      TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending','submitted','approved','rejected')),
  points          INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── 2. STARTUPS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startups (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  founder_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT,
  sector        TEXT,
  phase         TEXT DEFAULT 'ideacao' CHECK (phase IN ('ideacao','mvp','tracao','scaleup')),
  logo_url      TEXT,
  website_url   TEXT,
  mrr           NUMERIC(14,2) DEFAULT 0,
  arr           NUMERIC(14,2) DEFAULT 0,
  cac           NUMERIC(14,2) DEFAULT 0,
  churn_rate    NUMERIC(5,2)  DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── 3. KANBAN ITEMS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS kanban_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id    UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  description   TEXT,
  phase         TEXT NOT NULL CHECK (phase IN ('ideacao','mvp','tracao','scaleup')),
  priority      TEXT DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  due_date      DATE,
  assignee_id   UUID REFERENCES profiles(id),
  order_index   INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── 4. MILESTONES ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS milestones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id    UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  description   TEXT,
  target_date   DATE NOT NULL,
  completed_at  TIMESTAMPTZ,
  status        TEXT DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','delayed')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── 5. PROJECTS (Criadores) ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id            UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title                 TEXT NOT NULL,
  description           TEXT,
  sector                TEXT,
  stage                 TEXT DEFAULT 'idea' CHECK (stage IN ('idea','concept','prototype','applying')),
  pitch_deck_url        TEXT,
  submitted_to_prodigy  BOOLEAN DEFAULT FALSE,
  submission_status     TEXT CHECK (submission_status IN ('pending','reviewing','approved','rejected')),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ── 6. PROJECT FILES ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS project_files (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  url         TEXT NOT NULL,
  type        TEXT,
  size        BIGINT DEFAULT 0,
  version     INTEGER DEFAULT 1,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 7. CO-FOUNDER MATCHES ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cofounder_matches (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  matched_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score           NUMERIC(5,2) DEFAULT 0,
  matching_skills TEXT[],
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester_id, matched_id)
);

-- ── 8. COMMUNITY POSTS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content          TEXT NOT NULL,
  category         TEXT DEFAULT 'geral',
  is_success_story BOOLEAN DEFAULT FALSE,
  reactions        JSONB DEFAULT '[]',
  comments_count   INTEGER DEFAULT 0,
  points_awarded   INTEGER DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── 9. POST COMMENTS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS post_comments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id     UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 10. INVESTOR PROFILES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS investor_profiles (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id          UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kyc_status          TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending','submitted','approved','rejected')),
  kyc_submitted_at    TIMESTAMPTZ,
  kyc_approved_at     TIMESTAMPTZ,
  investment_limit    NUMERIC(14,2) DEFAULT 0,
  total_invested      NUMERIC(14,2) DEFAULT 0,
  accreditation_type  TEXT DEFAULT 'individual' CHECK (accreditation_type IN ('individual','institutional','family_office'))
);

-- ── 11. KYC SUBMISSIONS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS kyc_submissions (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  investor_id         UUID NOT NULL REFERENCES investor_profiles(id) ON DELETE CASCADE,
  full_name           TEXT NOT NULL,
  cpf                 TEXT NOT NULL,
  birth_date          DATE NOT NULL,
  address             TEXT NOT NULL,
  income_proof_url    TEXT,
  id_document_url     TEXT,
  selfie_url          TEXT,
  status              TEXT DEFAULT 'pending' CHECK (status IN ('pending','submitted','approved','rejected')),
  rejection_reason    TEXT,
  submitted_at        TIMESTAMPTZ,
  reviewed_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ── 12. DEALS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS deals (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id      UUID REFERENCES startups(id) ON DELETE SET NULL,
  stage           TEXT,
  sector          TEXT,
  target_raise    NUMERIC(14,2) NOT NULL,
  current_raise   NUMERIC(14,2) DEFAULT 0,
  valuation       NUMERIC(14,2) NOT NULL,
  equity_offered  NUMERIC(5,2) NOT NULL,
  min_ticket      NUMERIC(14,2) NOT NULL,
  description     TEXT,
  esg_score       NUMERIC(5,2),
  close_date      DATE NOT NULL,
  status          TEXT DEFAULT 'open' CHECK (status IN ('open','closing','closed')),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── 13. INVESTMENTS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS investments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  investor_id         UUID NOT NULL REFERENCES investor_profiles(id),
  deal_id             UUID NOT NULL REFERENCES deals(id),
  amount              NUMERIC(14,2) NOT NULL,
  equity_percentage   NUMERIC(5,4),
  status              TEXT DEFAULT 'pending' CHECK (status IN ('pending','signed','paid','active')),
  signed_at           TIMESTAMPTZ,
  document_url        TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ── 14. WAITLIST ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS waitlist (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email       TEXT UNIQUE NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('founder','creator','community','investor')),
  name        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════════════════════
--  ROW-LEVEL SECURITY POLICIES
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE startups         ENABLE ROW LEVEL SECURITY;
ALTER TABLE kanban_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones       ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_files    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cofounder_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts            ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE investor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_submissions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals            ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist         ENABLE ROW LEVEL SECURITY;

-- Profiles: users see their own; community posts are public-ish
CREATE POLICY "Users can view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Startups: founders own their startups
CREATE POLICY "Founders manage own startups" ON startups FOR ALL USING (auth.uid() = founder_id);

-- Kanban + Milestones: visible to startup owner
CREATE POLICY "Startup owner manages kanban" ON kanban_items FOR ALL
  USING (EXISTS (SELECT 1 FROM startups WHERE id = startup_id AND founder_id = auth.uid()));
CREATE POLICY "Startup owner manages milestones" ON milestones FOR ALL
  USING (EXISTS (SELECT 1 FROM startups WHERE id = startup_id AND founder_id = auth.uid()));

-- Projects: creators manage own projects
CREATE POLICY "Creators manage own projects" ON projects FOR ALL USING (auth.uid() = creator_id);
CREATE POLICY "Creators manage own files"    ON project_files FOR ALL
  USING (EXISTS (SELECT 1 FROM projects WHERE id = project_id AND creator_id = auth.uid()));

-- Co-founder matches: both parties can view
CREATE POLICY "Participants view matches" ON cofounder_matches FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = matched_id);
CREATE POLICY "Creators request matches" ON cofounder_matches FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

-- Posts: authenticated users can read all; owners manage their own
CREATE POLICY "Auth users read posts"  ON posts FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authors manage posts"   ON posts FOR ALL    USING (auth.uid() = author_id);
CREATE POLICY "Auth users read comments" ON post_comments FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authors manage comments"  ON post_comments FOR ALL USING (auth.uid() = author_id);

-- Investor area: strictly private
CREATE POLICY "Investors view own profile" ON investor_profiles FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Investors manage own KYC"   ON kyc_submissions FOR ALL
  USING (EXISTS (SELECT 1 FROM investor_profiles WHERE id = investor_id AND profile_id = auth.uid()));
CREATE POLICY "Approved investors view deals" ON deals FOR SELECT
  USING (EXISTS (SELECT 1 FROM investor_profiles WHERE profile_id = auth.uid() AND kyc_status = 'approved'));
CREATE POLICY "Investors manage own investments" ON investments FOR ALL
  USING (EXISTS (SELECT 1 FROM investor_profiles WHERE id = investor_id AND profile_id = auth.uid()));

-- Waitlist: public insert
CREATE POLICY "Anyone can join waitlist" ON waitlist FOR INSERT WITH CHECK (true);

-- ════════════════════════════════════════════════════════════════════════════
--  STORAGE BUCKETS
-- ════════════════════════════════════════════════════════════════════════════
-- Run separately in Supabase Dashboard → Storage → New bucket

-- INSERT INTO storage.buckets (id, name, public) VALUES ('project-files', 'project-files', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('kyc-documents', 'kyc-documents', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars',        'avatars',       true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('pitch-decks',    'pitch-decks',   false);

-- ════════════════════════════════════════════════════════════════════════════
--  SEED DATA (for testing)
-- ════════════════════════════════════════════════════════════════════════════

-- Sample deals visible to approved investors
INSERT INTO deals (stage, sector, target_raise, valuation, equity_offered, min_ticket, description, esg_score, close_date, status)
VALUES
  ('MVP', 'Fintech',     500000,  3000000,  8.5,  10000, 'Plataforma de regularização financeira com IA — 1.200 usuários ativos, NPS 72.', 74, '2026-07-31', 'open'),
  ('Tração', 'Agronegócio', 1200000, 8000000, 6.0, 25000, 'SaaS para gestão de propriedades rurais no Centro-Oeste — R$45k MRR.', 88, '2026-06-30', 'open'),
  ('Ideação', 'Healthtech', 300000,  1500000, 10.0, 5000, 'App de triagem de saúde por IA para clínicas populares.', 91, '2026-08-15', 'open')
ON CONFLICT DO NOTHING;
