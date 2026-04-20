'use client'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

// ── Nav structure ─────────────────────────────────────────────────────────────
type NavItem = { label: string; href: string; icon: React.ReactNode }
type NavSection = { title?: string; items: NavItem[] }

function ic(d: string) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="flex-shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

const NAV: Record<string, NavSection[]> = {
  founder: [
    { items: [
      { label: 'Visão Geral',  href: '/hub/founder',           icon: ic('M1.5 5.5L7.5 1.5L13.5 5.5V13H9.5V9H5.5V13H1.5V5.5Z') },
      { label: 'Kanban',       href: '/hub/founder/kanban',     icon: ic('M2 2h3v11H2zM6 2h3v7H6zM10 2h3v9h-3z') },
      { label: 'Milestones',   href: '/hub/founder/milestones', icon: ic('M1.5 7.5h12M7.5 1.5v12M4 4l7 7M11 4l-7 7') },
      { label: 'KPIs',         href: '/hub/founder/kpis',       icon: ic('M1.5 11.5l3.5-4 3 3 3.5-5 2.5 3') },
    ]},
    { title: 'Inteligência',  items: [
      { label: 'AI Scanner',   href: '/hub/founder/ai',         icon: ic('M7.5 1.5a6 6 0 100 12 6 6 0 000-12zM7.5 5v3l2 1.5') },
    ]},
  ],
  creator: [
    { items: [
      { label: 'Projetos',     href: '/hub/creator',            icon: ic('M2 2.5A.5.5 0 012.5 2h5l3 3v7.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-10zM7.5 2v3h3') },
      { label: 'Submeter',     href: '/hub/creator/submit',     icon: ic('M7.5 10V2.5M4 6l3.5-3.5L11 6M2.5 13h10') },
    ]},
    { title: 'Ferramentas', items: [
      { label: 'Pitch Builder', href: '/hub/creator/pitch-builder', icon: ic('M2 3h11v8H2zM5 13h5M7.5 11v2') },
      { label: 'Co-Founders',  href: '/hub/creator/matching',   icon: ic('M5 6a2 2 0 100-4 2 2 0 000 4zM10 6a2 2 0 100-4 2 2 0 000 4zM1.5 13c0-2 1.5-3.5 3.5-3.5h5c2 0 3.5 1.5 3.5 3.5') },
    ]},
  ],
  community: [
    { items: [
      { label: 'Feed',         href: '/hub/community',          icon: ic('M1.5 4h12M1.5 7.5h9M1.5 11h7') },
      { label: 'Fórum',        href: '/hub/community/forum',    icon: ic('M2.5 2h10a1 1 0 011 1v6a1 1 0 01-1 1h-4l-3 2.5V10h-3a1 1 0 01-1-1V3a1 1 0 011-1z') },
      { label: 'Eventos',      href: '/hub/community/events',   icon: ic('M2.5 3.5h10M2.5 3.5v9a1 1 0 001 1h7a1 1 0 001-1v-9M5 3.5V2M10 3.5V2M5.5 7h4M5.5 9.5h2') },
      { label: 'Ranking',      href: '/hub/community/ranking',  icon: ic('M7.5 1.5L9 5.5h4L9.5 8l1.5 4-3.5-2.5L4 12l1.5-4L2 5.5h4z') },
      { label: 'Destaques',    href: '/hub/community/success',  icon: ic('M7.5 1.5v12M3.5 5.5h8M2.5 9.5h10') },
    ]},
  ],
  investor: [
    { items: [
      { label: 'Portfólio',   href: '/hub/investor',           icon: ic('M2 13V6l5.5-4.5L13 6v7H9V9H6v4z') },
      { label: 'Deal Flow',   href: '/hub/investor/deals',     icon: ic('M1.5 7.5h12M7.5 1.5l5 6-5 6M7.5 1.5l-5 6 5 6') },
      { label: 'Analytics',   href: '/hub/investor/portfolio', icon: ic('M1.5 11.5l3-4 3 2.5 4-6 2.5 3') },
    ]},
    { title: 'Compliance', items: [
      { label: 'KYC',         href: '/hub/investor/kyc',       icon: ic('M7.5 1.5l5 2v4c0 2.8-2 5.1-5 6-3-0.9-5-3.2-5-6v-4l5-2z') },
    ]},
  ],
}

const ROLE_LABELS: Record<string, string> = {
  founder: 'Founder', creator: 'Creator', community: 'Comunidade', investor: 'Investidor',
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function HubLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const [profile, setProfile]     = useState<Profile | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/auth/login'); return }
      supabase.from('profiles').select('*').eq('id', user.id).single()
        .then(({ data }) => setProfile(data))
    })
  }, [router])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const role     = profile?.role || 'founder'
  const sections = NAV[role] || NAV.founder
  const initials = profile?.full_name?.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || '?'

  return (
    <div className="flex h-screen bg-app overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className={`
        flex flex-col w-56 bg-surface border-r border-line flex-shrink-0
        transition-transform duration-200
        md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        fixed md:static inset-y-0 left-0 z-40
      `}>

        {/* Wordmark */}
        <div className="flex items-center gap-2.5 px-5 h-14 border-b border-line flex-shrink-0">
          <div className="w-6 h-6 rounded bg-accent flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 10V4l4-3 4 3v6H8V7H4v3H2z" fill="white"/>
            </svg>
          </div>
          <div>
            <span className="text-hi text-sm font-semibold">Prodigy Hub</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {sections.map((section, si) => (
            <div key={si} className={si > 0 ? 'mt-5' : ''}>
              {section.title && (
                <div className="label px-2 mb-2">{section.title}</div>
              )}
              <div className="flex flex-col gap-0.5">
                {section.items.map(item => {
                  const active = pathname === item.href || (item.href !== '/hub/founder' && item.href !== '/hub/investor' && item.href !== '/hub/creator' && item.href !== '/hub/community' && pathname.startsWith(item.href))
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`
                        flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium transition-colors
                        ${active
                          ? 'bg-overlay text-hi'
                          : 'text-mid hover:text-hi hover:bg-overlay/60'
                        }
                      `}
                    >
                      <span className={active ? 'text-accent' : 'text-lo'}>
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Profile + actions */}
        <div className="border-t border-line px-3 py-3 flex-shrink-0">
          {/* User row */}
          {profile && (
            <div className="flex items-center gap-2.5 px-2.5 py-2 mb-1">
              <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-[11px] font-bold text-accent flex-shrink-0">
                {profile.avatar_url
                  ? <img src={profile.avatar_url} className="w-full h-full object-cover rounded-full" alt="" />
                  : initials}
              </div>
              <div className="min-w-0">
                <div className="text-hi text-[13px] font-medium truncate">{profile.full_name || 'Usuário'}</div>
                <div className="text-lo text-[11px]">{ROLE_LABELS[role]}</div>
              </div>
            </div>
          )}
          <Link
            href="https://www.prodigyconcept.com.br"
            target="_blank"
            className="flex items-center gap-2 px-2.5 py-1.5 text-[12px] text-lo hover:text-mid transition-colors rounded-md hover:bg-overlay"
          >
            {ic('M7.5 1.5a6 6 0 100 12 6 6 0 000-12zM1.5 7.5h12M7.5 1.5C5.5 4 4.5 5.7 4.5 7.5s1 3.5 3 6M7.5 1.5c2 2.5 3 4.2 3 6s-1 3.5-3 6')}
            Prodigy Concept
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-2.5 py-1.5 text-[12px] text-lo hover:text-danger transition-colors rounded-md hover:bg-overlay text-left"
          >
            {ic('M9.5 2.5H12.5V12.5H9.5M6 9.5L1.5 7.5L6 5.5M1.5 7.5H9.5')}
            Sair
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top bar */}
        <header className="h-14 bg-surface border-b border-line flex items-center px-5 gap-4 flex-shrink-0">
          <button
            className="md:hidden text-mid hover:text-hi transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {ic('M1.5 4h12M1.5 7.5h12M1.5 11h12')}
          </button>

          <div className="flex-1" />

          {/* KYC warning */}
          {profile?.role === 'investor' && profile.kyc_status !== 'approved' && (
            <Link
              href="/hub/investor/kyc"
              className="flex items-center gap-1.5 text-[12px] font-medium text-warning bg-warning/10 border border-warning/25 rounded-md px-3 py-1.5 hover:bg-warning/15 transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M6.5 1.5l5 9h-10l5-9z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                <path d="M6.5 5.5v2.5M6.5 9.5v.01" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
              KYC pendente
            </Link>
          )}

          {/* Avatar */}
          <div
            className="w-7 h-7 rounded-full bg-accent/15 border border-accent/25 flex items-center justify-center text-[11px] font-semibold text-accent cursor-pointer hover:bg-accent/20 transition-colors"
            onClick={() => router.push(`/hub/${role}`)}
            title={profile?.full_name || ''}
          >
            {initials}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
