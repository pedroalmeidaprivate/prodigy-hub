'use client'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

const NAV_ITEMS: Record<string, { icon: string; label: string; href: string }[]> = {
  founder: [
    { icon: '📊', label: 'Dashboard',   href: '/hub/founder' },
    { icon: '📋', label: 'Kanban',      href: '/hub/founder/kanban' },
    { icon: '🎯', label: 'Milestones',  href: '/hub/founder/milestones' },
    { icon: '📈', label: 'KPIs',        href: '/hub/founder/kpis' },
    { icon: '🤖', label: 'AI Insights', href: '/hub/founder/ai' },
  ],
  creator: [
    { icon: '🗂️',  label: 'Meus Projetos',  href: '/hub/creator' },
    { icon: '⚡',  label: 'Pitch AI Builder',href: '/hub/creator/pitch-builder' },
    { icon: '🤝',  label: 'Co-Founder Match',href: '/hub/creator/matching' },
    { icon: '📤',  label: 'Submeter Projeto', href: '/hub/creator/submit' },
  ],
  community: [
    { icon: '🏠', label: 'Feed',         href: '/hub/community' },
    { icon: '🏆', label: 'Success Feed', href: '/hub/community/success' },
    { icon: '🗣️', label: 'Fórum',        href: '/hub/community/forum' },
    { icon: '📅', label: 'Eventos',      href: '/hub/community/events' },
    { icon: '👑', label: 'Ranking',      href: '/hub/community/ranking' },
  ],
  investor: [
    { icon: '📊', label: 'Portfólio',   href: '/hub/investor' },
    { icon: '🛡️', label: 'KYC',         href: '/hub/investor/kyc' },
    { icon: '💼', label: 'Deal Flow',   href: '/hub/investor/deals' },
    { icon: '🔮', label: 'Analytics',   href: '/hub/investor/portfolio' },
  ],
}

export default function HubLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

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

  const role    = profile?.role || 'founder'
  const navItems = NAV_ITEMS[role] || NAV_ITEMS.founder

  const roleColors: Record<string, string> = {
    founder: 'text-purple-400', creator: 'text-blue-400',
    community: 'text-green-400', investor: 'text-yellow-400',
  }
  const roleLabels: Record<string, string> = {
    founder: 'Founder', creator: 'Criador', community: 'Comunidade', investor: 'Investidor',
  }

  return (
    <div className="flex h-screen bg-[#0A0A0A] overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        flex flex-col w-64 bg-[#111111] border-r border-white/8 flex-shrink-0
        transition-transform duration-200
        md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        fixed md:relative inset-y-0 left-0 z-40
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-white/8">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xs">PC</div>
            <div>
              <div className="text-white font-bold text-sm leading-tight">Prodigy Hub</div>
              <div className="text-white/35 text-xs">por Prodigy Concept</div>
            </div>
          </Link>
        </div>

        {/* Profile badge */}
        {profile && (
          <div className="px-4 py-3 mx-3 mt-4 bg-white/4 rounded-xl border border-white/8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-lg">
                {profile.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover rounded-xl" alt="" /> : '👤'}
              </div>
              <div className="min-w-0">
                <div className="text-white text-sm font-semibold truncate">{profile.full_name || 'Usuário'}</div>
                <div className={`text-xs font-bold ${roleColors[role]}`}>{roleLabels[role]}</div>
              </div>
            </div>
            {role === 'community' && (
              <div className="mt-2 flex items-center gap-1.5">
                <span className="text-yellow-400 text-xs">⭐</span>
                <span className="text-white/50 text-xs">{(profile.points || 0).toLocaleString('pt-BR')} pontos</span>
              </div>
            )}
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 p-4 pt-2 flex flex-col gap-1 overflow-y-auto">
          {navItems.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-primary/15 text-white border border-primary/25'
                    : 'text-white/55 hover:text-white hover:bg-white/6'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-white/8 flex flex-col gap-2">
          <Link href="https://www.prodigyconcept.com" target="_blank"
            className="flex items-center gap-2 text-white/35 hover:text-white/60 text-xs transition-colors px-3 py-2">
            <span>🌐</span> Ir ao site
          </Link>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-white/35 hover:text-red-400 text-xs transition-colors px-3 py-2 w-full text-left">
            <span>🚪</span> Sair
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-white/8 flex items-center px-6 gap-4 flex-shrink-0">
          <button className="md:hidden text-white/60 hover:text-white" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <div className="flex-1" />
          {profile?.role === 'investor' && profile.kyc_status !== 'approved' && (
            <Link href="/hub/investor/kyc"
              className="text-xs bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 rounded-lg px-3 py-1.5 font-semibold hover:bg-yellow-500/25 transition-colors">
              ⚠️ Complete o KYC
            </Link>
          )}
          <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/25 flex items-center justify-center text-sm cursor-pointer"
            onClick={() => router.push(`/hub/${role}`)}>
            {profile?.full_name?.[0]?.toUpperCase() || '?'}
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
