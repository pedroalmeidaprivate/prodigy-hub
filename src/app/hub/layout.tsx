'use client'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

type NavItem  = { label: string; href: string; icon: string }
type NavGroup = { title?: string; items: NavItem[] }

const NAV: Record<string, NavGroup[]> = {
  founder: [
    { items: [
      { label: 'Visão Geral', href: '/hub/founder',           icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10' },
      { label: 'Kanban',      href: '/hub/founder/kanban',     icon: 'M3 3h5v18H3zM10 3h4v11h-4zM17 3h4v14h-4z' },
      { label: 'Milestones',  href: '/hub/founder/milestones', icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' },
      { label: 'KPIs',        href: '/hub/founder/kpis',       icon: 'M3 18l4-8 4 4 4-6 4 4' },
    ]},
    { title: 'IA', items: [
      { label: 'AI Scanner',  href: '/hub/founder/ai',         icon: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 8v4M12 16h.01' },
    ]},
  ],
  creator: [
    { items: [
      { label: 'Projetos',    href: '/hub/creator',               icon: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6' },
      { label: 'Submeter',    href: '/hub/creator/submit',        icon: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12' },
    ]},
    { title: 'Tools', items: [
      { label: 'Pitch',       href: '/hub/creator/pitch-builder', icon: 'M2 3h20v14H2zM8 21h8M12 17v4' },
      { label: 'Co-Founders', href: '/hub/creator/matching',      icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 7a4 4 0 100 8 4 4 0 000-8z' },
    ]},
  ],
  community: [
    { items: [
      { label: 'Feed',      href: '/hub/community',         icon: 'M3 6h18M3 12h18M3 18h18' },
      { label: 'Fórum',     href: '/hub/community/forum',   icon: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z' },
      { label: 'Eventos',   href: '/hub/community/events',  icon: 'M8 7V3M16 7V3M3 11h18M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
      { label: 'Ranking',   href: '/hub/community/ranking', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
      { label: 'Destaques', href: '/hub/community/success', icon: 'M5 3l14 9-14 9V3z' },
    ]},
  ],
  investor: [
    { items: [
      { label: 'Portfólio', href: '/hub/investor',           icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
      { label: 'Deal Flow', href: '/hub/investor/deals',     icon: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' },
      { label: 'Analytics', href: '/hub/investor/portfolio', icon: 'M18 20V10M12 20V4M6 20v-6' },
    ]},
    { title: 'KYC', items: [
      { label: 'Verificação', href: '/hub/investor/kyc',     icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
    ]},
  ],
}

const ROLE_LABELS: Record<string, string> = {
  founder: 'Founder', creator: 'Creator', community: 'Comunidade', investor: 'Investidor',
}

function NavRailItem({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className="flex flex-col items-center gap-1 py-0.5 w-full"
      style={{ color: active ? 'var(--on-surface)' : 'var(--on-surface-var)' }}
    >
      <div
        className="flex items-center justify-center w-14 h-8 rounded-full transition-colors"
        style={{
          background: active ? 'var(--secondary-container)' : 'transparent',
          color:      active ? 'var(--on-secondary-cont)'   : 'inherit',
        }}
      >
        <Icon d={item.icon} size={20} />
      </div>
      <span className="text-[10px] font-medium leading-tight text-center">{item.label}</span>
    </Link>
  )
}

export default function HubLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const [profile, setProfile]       = useState<Profile | null>(null)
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
  const groups   = NAV[role] || NAV.founder
  const initials = profile?.full_name?.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || '??'

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--surface-dim)' }}>

      {/* ── MD3 Navigation Rail ── */}
      <nav
        className={`
          flex flex-col items-center w-[88px] py-3 flex-shrink-0
          transition-transform duration-300
          md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          fixed md:static inset-y-0 left-0 z-40
        `}
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--outline-var)' }}
      >
        {/* Logo mark */}
        <Link
          href={`/hub/${role}`}
          className="flex items-center justify-center w-12 h-12 rounded-2xl mb-2 flex-shrink-0"
          style={{ background: 'var(--primary-container)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M4 20V9L12 4L20 9V20H15V14H9V20H4Z" fill="var(--on-primary-cont)"/>
          </svg>
        </Link>

        {/* Items */}
        <div className="flex-1 flex flex-col items-center gap-0.5 px-1 pt-2 overflow-y-auto w-full">
          {groups.map((group, gi) => (
            <div
              key={gi}
              className={`w-full ${gi > 0 ? 'mt-2 pt-2' : ''}`}
              style={gi > 0 ? { borderTop: '1px solid var(--outline-var)' } : {}}
            >
              {group.title && (
                <p
                  className="text-[9px] font-bold uppercase tracking-widest text-center mb-1"
                  style={{ color: 'var(--on-surface-var)', opacity: 0.55 }}
                >
                  {group.title}
                </p>
              )}
              {group.items.map(item => {
                const active =
                  pathname === item.href ||
                  (!['/hub/founder','/hub/investor','/hub/creator','/hub/community'].includes(item.href) &&
                   pathname.startsWith(item.href))
                return <NavRailItem key={item.href} item={item} active={active} />
              })}
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div
          className="flex flex-col items-center gap-1.5 pt-2 flex-shrink-0 w-full px-2"
          style={{ borderTop: '1px solid var(--outline-var)' }}
        >
          {profile?.role === 'investor' && profile.kyc_status !== 'approved' && (
            <Link
              href="/hub/investor/kyc"
              className="flex items-center justify-center w-9 h-9 rounded-full"
              style={{ background: 'rgba(255,185,81,0.15)', color: 'var(--warning)' }}
              title="KYC pendente"
            >
              <Icon d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" size={16} />
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 group"
            title="Sair"
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold overflow-hidden transition-opacity group-hover:opacity-70"
              style={{ background: 'var(--secondary-container)', color: 'var(--on-secondary-cont)' }}
            >
              {profile?.avatar_url
                ? <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
                : initials}
            </div>
            <span className="text-[9px]" style={{ color: 'var(--on-surface-var)' }}>Sair</span>
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header
          className="flex items-center px-8 h-14 gap-4 flex-shrink-0"
          style={{ background: 'var(--surface)', borderBottom: '1px solid var(--outline-var)' }}
        >
          <button className="md:hidden" style={{ color: 'var(--on-surface-var)' }} onClick={() => setMobileOpen(!mobileOpen)}>
            <Icon d="M3 6h18M3 12h18M3 18h18" />
          </button>
          <div className="flex-1" />
          {profile && (
            <span
              className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[12px] font-medium"
              style={{ background: 'var(--secondary-container)', color: 'var(--on-secondary-cont)' }}
            >
              {ROLE_LABELS[role]}
            </span>
          )}
          {profile && (
            <span className="text-[14px] font-medium hidden md:block" style={{ color: 'var(--on-surface-var)' }}>
              {profile.full_name?.split(' ')[0]}
            </span>
          )}
          <button
            onClick={() => router.push(`/hub/${role}`)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold overflow-hidden flex-shrink-0"
            style={{ background: 'var(--secondary-container)', color: 'var(--on-secondary-cont)' }}
          >
            {profile?.avatar_url
              ? <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
              : initials}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
