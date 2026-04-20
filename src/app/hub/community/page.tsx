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
  if (h < 24) return `há ${h}h`
  return `há ${Math.floor(h / 24)}d`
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
    <div className="max-w-6xl mx-auto p-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Feed ── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-hi text-xl font-semibold">Feed</h1>
            <Link href="/hub/community/forum" className="text-lo text-[12px] hover:text-mid transition-colors">
              Fórum →
            </Link>
          </div>

          {/* Compose */}
          {profile && (
            <form onSubmit={handlePost} className="card p-4">
              <textarea
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                rows={3}
                placeholder="Compartilhe uma conquista, dúvida ou insight com o ecossistema…"
                className="w-full bg-transparent text-hi placeholder-lo text-[13px] resize-none outline-none leading-relaxed"
              />
              <div className="flex items-center justify-end mt-3 pt-3 border-t border-line">
                <button
                  type="submit"
                  disabled={posting || !newPost.trim()}
                  className="btn-primary text-[12px] py-1.5 px-4"
                >
                  {posting ? 'Publicando…' : 'Publicar'}
                </button>
              </div>
            </form>
          )}

          {/* Posts */}
          {posts.map(post => (
            <div
              key={post.id}
              className={`card p-4 ${post.is_success_story ? 'border-warning/30' : ''}`}
            >
              {post.is_success_story && (
                <div className="label text-warning mb-3">Caso de sucesso</div>
              )}

              {/* Author row */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-[11px] font-bold text-accent flex-shrink-0">
                  {initials(post.author?.full_name || '?')}
                </div>
                <div>
                  <div className="text-hi text-[13px] font-medium">{post.author?.full_name || 'Anônimo'}</div>
                  <div className="text-lo text-[11px]">{timeAgo(post.created_at)}</div>
                </div>
              </div>

              <p className="text-mid text-[13px] leading-relaxed">{post.content}</p>

              {/* Footer */}
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-line">
                <button className="text-lo hover:text-mid text-[12px] transition-colors flex items-center gap-1.5">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M6.5 1.5C4 1.5 2 3.5 2 6c0 1 .3 1.9.9 2.6L2 11.5l2.9-.9C5.5 11 6 11 6.5 11c2.5 0 4.5-2 4.5-4.5s-2-5-4.5-5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                  </svg>
                  {post.comments_count}
                </button>
                <button className="text-lo hover:text-success text-[12px] transition-colors flex items-center gap-1.5">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M6.5 2v9M2.5 6l4-4 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {post.reactions.length}
                </button>
                <span className="ml-auto text-accent text-[11px] font-semibold">+{post.points_awarded} pts</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-4">

          {/* User points */}
          {profile && (
            <div className="card p-5">
              <div className="label mb-3">Seus pontos</div>
              <div className="text-hi text-3xl font-semibold tracking-tight">{(profile.points || 0).toLocaleString('pt-BR')}</div>
              <div className="text-lo text-[12px] mt-2">Ganhe pontos publicando e comentando</div>
            </div>
          )}

          {/* Ranking */}
          <div className="card">
            <div className="px-4 py-3 border-b border-line flex items-center justify-between">
              <span className="text-hi text-[13px] font-semibold">Ranking semanal</span>
              <Link href="/hub/community/ranking" className="text-lo text-[11px] hover:text-mid transition-colors">Ver tudo →</Link>
            </div>
            <div className="p-3 space-y-1">
              {LEADERBOARD.map(m => (
                <div key={m.rank} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-overlay transition-colors">
                  <span className="text-lo text-[11px] font-mono w-4 text-center">{m.rank}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-hi text-[12px] font-medium truncate">{m.name}</div>
                  </div>
                  <span className="text-accent text-[12px] font-semibold">{m.points}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Events */}
          <div className="card">
            <div className="px-4 py-3 border-b border-line flex items-center justify-between">
              <span className="text-hi text-[13px] font-semibold">Próximos eventos</span>
              <Link href="/hub/community/events" className="text-lo text-[11px] hover:text-mid transition-colors">Ver tudo →</Link>
            </div>
            <div className="p-3 space-y-2">
              {UPCOMING_EVENTS.map((ev, i) => (
                <div key={i} className="flex items-start gap-3 px-1 py-1.5">
                  <div className="w-10 bg-accent-dim border border-accent-border rounded-md py-1 text-center flex-shrink-0">
                    <div className="text-accent text-[14px] font-semibold leading-none">{ev.day}</div>
                    <div className="text-accent/60 text-[9px] font-semibold mt-0.5">{ev.month}</div>
                  </div>
                  <div>
                    <div className="text-hi text-[12px] font-medium leading-snug">{ev.title}</div>
                    <div className="text-lo text-[11px] mt-0.5">{ev.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
