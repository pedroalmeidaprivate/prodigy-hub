'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import type { Post, Profile } from '@/types'

const MOCK_POSTS: Post[] = [
  {
    id: 'post1', author_id: 'u1',
    content: 'Acabamos de fechar nossa primeira venda enterprise — R$48k ARR adicionado em um único contrato. Seis meses de validação resultaram neste momento. Obrigado ao ecossistema Prodigy pela estrutura e mentoria.',
    category: 'fintech', is_success_story: true, reactions: [{ user_id: 'u2', emoji: '+1' }, { user_id: 'u3', emoji: '+1' }],
    comments_count: 12, points_awarded: 50, created_at: '2026-04-18T14:00:00Z',
    author: { id: 'u1', email: '', full_name: 'Rodrigo Alves', role: 'founder', two_fa_enabled: false, points: 480, created_at: '', updated_at: '' },
  },
  {
    id: 'post2', author_id: 'u2',
    content: 'Alguém tem experiência com precificação de SaaS B2B no Brasil? Estamos no dilema entre freemium com upsell vs. trial de 14 dias. Nossa ACV-alvo é R$12k/ano.',
    category: 'geral', is_success_story: false, reactions: [{ user_id: 'u3', emoji: '+1' }],
    comments_count: 8, points_awarded: 10, created_at: '2026-04-18T10:30:00Z',
    author: { id: 'u2', email: '', full_name: 'Camila Souza', role: 'creator', two_fa_enabled: false, points: 125, created_at: '', updated_at: '' },
  },
  {
    id: 'post3', author_id: 'u3',
    content: 'As 5 métricas que todo founder de SaaS B2B precisa monitorar diariamente: MRR, ARR, NDR (Net Dollar Retention), CAC Payback Period e Magic Number. Thread completa nos comentários.',
    category: 'geral', is_success_story: false, reactions: [{ user_id: 'u4', emoji: '+1' }, { user_id: 'u1', emoji: '+1' }, { user_id: 'u5', emoji: '+1' }],
    comments_count: 22, points_awarded: 35, created_at: '2026-04-17T20:00:00Z',
    author: { id: 'u3', email: '', full_name: 'Felipe Mendes', role: 'community', two_fa_enabled: false, points: 890, created_at: '', updated_at: '' },
  },
]

const LEADERBOARD = [
  { name: 'Felipe Mendes', points: 890, rank: 1 },
  { name: 'Ana Costa',     points: 720, rank: 2 },
  { name: 'Rodrigo Alves', points: 480, rank: 3 },
  { name: 'Lucas Pereira', points: 310, rank: 4 },
  { name: 'Camila Souza',  points: 125, rank: 5 },
]

const UPCOMING_EVENTS = [
  { day: '24', month: 'ABR', title: 'Webinar: Fundraising B2B',  sub: '19h · Online' },
  { day: '02', month: 'MAI', title: 'Speed Dating Founders',      sub: 'Brasília · Presencial' },
]

function initials(name: string) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 24) return `ha ${h}h`
  return `ha ${Math.floor(h / 24)}d`
}

export default function CommunityDashboard() {
  const [posts, setPosts]     = useState<Post[]>(MOCK_POSTS)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [newPost, setNewPost] = useState('')
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single()
        .then(({ data }) => setProfile(data))
      supabase.from('posts').select('*, author:profiles(*)').order('created_at', { ascending: false }).limit(20)
        .then(({ data }) => { if (data?.length) setPosts(data as Post[]) })
    })
  }, [])

  async function handlePost(e: React.FormEvent) {
    e.preventDefault()
    if (!newPost.trim() || !profile) return
    setPosting(true)
    const { data } = await supabase.from('posts')
      .insert({ author_id: profile.id, content: newPost, category: 'geral' })
      .select('*, author:profiles(*)')
      .single()
    if (data) setPosts(prev => [data as Post, ...prev])
    setNewPost('')
    setPosting(false)
  }

  return (
    <div
      className="min-h-screen p-8 animate-fade-in"
      style={{ backgroundColor: 'var(--surface-dim)' }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Feed — 2/3 */}
          <div className="lg:col-span-2 space-y-4">

            {/* Header */}
            <div className="flex items-center justify-between">
              <h1
                className="text-[28px] font-semibold leading-tight"
                style={{ color: 'var(--on-surface)' }}
              >
                Feed
              </h1>
              <Link
                href="/hub/community/forum"
                className="text-[13px] transition-colors"
                style={{ color: 'var(--on-surface-var)' }}
              >
                Forum
              </Link>
            </div>

            {/* Compose */}
            {profile && (
              <form onSubmit={handlePost} className="card p-5">
                <textarea
                  value={newPost}
                  onChange={e => setNewPost(e.target.value)}
                  rows={3}
                  placeholder="Compartilhe uma conquista, duvida ou insight com o ecossistema..."
                  className="w-full bg-transparent text-[14px] resize-none outline-none leading-relaxed"
                  style={{
                    color: 'var(--on-surface)',
                    caretColor: 'var(--primary)',
                  }}
                />
                <div
                  className="flex items-center justify-end mt-3 pt-3"
                  style={{ borderTop: '1px solid var(--outline-var)' }}
                >
                  <button
                    type="submit"
                    disabled={posting || !newPost.trim()}
                    className="btn-filled text-[13px] px-5 py-2"
                  >
                    {posting ? 'Publicando...' : 'Publicar'}
                  </button>
                </div>
              </form>
            )}

            {/* Posts */}
            {posts.map(post => (
              <div
                key={post.id}
                className="card p-5"
                style={post.is_success_story ? {
                  borderLeft: '3px solid color-mix(in srgb, var(--warning) 60%, transparent)',
                } : undefined}
              >
                {post.is_success_story && (
                  <div
                    className="label-sm mb-3"
                    style={{ color: 'var(--warning)' }}
                  >
                    Caso de sucesso
                  </div>
                )}

                {/* Author row */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0"
                    style={{
                      backgroundColor: 'var(--secondary-container)',
                      color: 'var(--on-secondary-cont)',
                    }}
                  >
                    {initials(post.author?.full_name || '?')}
                  </div>
                  <div>
                    <div
                      className="text-[14px] font-medium"
                      style={{ color: 'var(--on-surface)' }}
                    >
                      {post.author?.full_name || 'Anonimo'}
                    </div>
                    <div
                      className="text-[12px]"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      {timeAgo(post.created_at)}
                    </div>
                  </div>
                </div>

                <p
                  className="text-[14px] leading-relaxed"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  {post.content}
                </p>

                {/* Footer */}
                <div
                  className="flex items-center gap-5 mt-4 pt-4"
                  style={{ borderTop: '1px solid var(--outline-var)' }}
                >
                  <button
                    className="text-[13px] flex items-center gap-1.5 transition-colors"
                    style={{ color: 'var(--on-surface-var)' }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 1.5C4.2 1.5 2 3.7 2 6.5c0 1.1.35 2.1 1 2.9L2 12.5l3.1-1C5.8 11.8 6.4 12 7 12c2.8 0 5-2.2 5-5s-2.2-5.5-5-5.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                    </svg>
                    {post.comments_count}
                  </button>
                  <button
                    className="text-[13px] flex items-center gap-1.5 transition-colors"
                    style={{ color: 'var(--on-surface-var)' }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 2v10M3 6l4-4 4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {post.reactions.length}
                  </button>
                  <span
                    className="ml-auto text-[12px] font-semibold"
                    style={{ color: 'var(--primary)' }}
                  >
                    +{post.points_awarded} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar — 1/3 */}
          <div className="space-y-4">

            {/* User points */}
            {profile && (
              <div className="card p-6">
                <div
                  className="label-sm mb-3"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  Seus pontos
                </div>
                <div
                  className="text-[32px] font-semibold tracking-tight leading-none"
                  style={{ color: 'var(--on-surface)' }}
                >
                  {(profile.points || 0).toLocaleString('pt-BR')}
                </div>
                <div
                  className="text-[13px] mt-3"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  Ganhe pontos publicando e comentando
                </div>
              </div>
            )}

            {/* Ranking */}
            <div className="card overflow-hidden">
              <div
                className="px-5 py-4 flex items-center justify-between"
                style={{ borderBottom: '1px solid var(--outline-var)' }}
              >
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--on-surface)' }}
                >
                  Ranking semanal
                </span>
                <Link
                  href="/hub/community/ranking"
                  className="text-[12px] transition-colors"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  Ver tudo
                </Link>
              </div>
              <div className="p-3 space-y-1">
                {LEADERBOARD.map(m => (
                  <div
                    key={m.rank}
                    className="flex items-center gap-3 px-2 py-2 rounded-xl transition-colors"
                    style={{ cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--surface-high)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span
                      className="text-[12px] font-mono w-5 text-center tabular-nums"
                      style={{ color: 'var(--on-surface-var)' }}
                    >
                      {m.rank}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[13px] font-medium truncate"
                        style={{ color: 'var(--on-surface)' }}
                      >
                        {m.name}
                      </div>
                    </div>
                    <span
                      className="text-[13px] font-semibold tabular-nums"
                      style={{ color: 'var(--primary)' }}
                    >
                      {m.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Events */}
            <div className="card overflow-hidden">
              <div
                className="px-5 py-4 flex items-center justify-between"
                style={{ borderBottom: '1px solid var(--outline-var)' }}
              >
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--on-surface)' }}
                >
                  Proximos eventos
                </span>
                <Link
                  href="/hub/community/events"
                  className="text-[12px] transition-colors"
                  style={{ color: 'var(--on-surface-var)' }}
                >
                  Ver tudo
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {UPCOMING_EVENTS.map((ev, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className="w-11 rounded-xl py-1.5 text-center flex-shrink-0"
                      style={{
                        backgroundColor: 'var(--primary-container)',
                        border: '1px solid color-mix(in srgb, var(--primary) 25%, transparent)',
                      }}
                    >
                      <div
                        className="text-[15px] font-semibold leading-none"
                        style={{ color: 'var(--on-primary-cont)' }}
                      >
                        {ev.day}
                      </div>
                      <div
                        className="text-[9px] font-semibold mt-0.5 tracking-wide"
                        style={{ color: 'color-mix(in srgb, var(--on-primary-cont) 60%, transparent)' }}
                      >
                        {ev.month}
                      </div>
                    </div>
                    <div>
                      <div
                        className="text-[13px] font-medium leading-snug"
                        style={{ color: 'var(--on-surface)' }}
                      >
                        {ev.title}
                      </div>
                      <div
                        className="text-[12px] mt-0.5"
                        style={{ color: 'var(--on-surface-var)' }}
                      >
                        {ev.sub}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
