'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Post, Profile } from '@/types'

const MOCK_POSTS: Post[] = [
  {
    id: 'post1', author_id: 'u1', content: '🎉 Acabamos de fechar nossa primeira venda enterprise! R$48k ARR adicionado em um único contrato. 6 meses de validação resultaram neste momento. Obrigado ao ecossistema Prodigy pela estrutura e mentoria!',
    category: 'fintech', is_success_story: true, reactions: [{user_id:'u2', emoji:'🔥'},{user_id:'u3', emoji:'🚀'},{user_id:'u4', emoji:'💜'}],
    comments_count: 12, points_awarded: 50, created_at: '2026-04-18T14:00:00Z',
    author: { id:'u1', email:'', full_name:'Rodrigo Alves', role:'founder', two_fa_enabled:false, points:480, created_at:'', updated_at:'' },
  },
  {
    id: 'post2', author_id: 'u2', content: 'Alguém tem experiência com precificação de SaaS B2B no Brasil? Estamos no dilema entre freemium com upsell vs. trial de 14 dias. Nossa ACV-alvo é R$12k/ano.',
    category: 'geral', is_success_story: false, reactions: [{user_id:'u3', emoji:'👍'}],
    comments_count: 8, points_awarded: 10, created_at: '2026-04-18T10:30:00Z',
    author: { id:'u2', email:'', full_name:'Camila Souza', role:'creator', two_fa_enabled:false, points:125, created_at:'', updated_at:'' },
  },
  {
    id: 'post3', author_id: 'u3', content: '📊 Análise: as 5 métricas que todo founder de SaaS B2B precisa monitorar diariamente — MRR, ARR, NDR (Net Dollar Retention), CAC Payback Period e Magic Number. Thread completa 👇',
    category: 'geral', is_success_story: false, reactions: [{user_id:'u4', emoji:'💡'},{user_id:'u1', emoji:'🙌'},{user_id:'u5', emoji:'💜'}],
    comments_count: 22, points_awarded: 35, created_at: '2026-04-17T20:00:00Z',
    author: { id:'u3', email:'', full_name:'Felipe Mendes', role:'community', two_fa_enabled:false, points:890, created_at:'', updated_at:'' },
  },
]

const LEADERBOARD = [
  { name: 'Felipe Mendes',  points: 890, role: 'community', badge: '🏆' },
  { name: 'Ana Costa',      points: 720, role: 'founder',   badge: '🥈' },
  { name: 'Rodrigo Alves',  points: 480, role: 'founder',   badge: '🥉' },
  { name: 'Lucas Pereira',  points: 310, role: 'creator',   badge: '⭐' },
  { name: 'Camila Souza',   points: 125, role: 'creator',   badge: '⭐' },
]

const CATEGORY_EMOJIS: Record<string, string> = {
  fintech:'💳', agritech:'🌾', healthtech:'❤️', geral:'💬', edtech:'📚', proptech:'🏗️'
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
        .then(({ data }) => { if (data && data.length > 0) setPosts(data as Post[]) })
    })
  }, [])

  async function handlePost(e: React.FormEvent) {
    e.preventDefault()
    if (!newPost.trim() || !profile) return
    setPosting(true)
    const { data } = await supabase.from('posts').insert({
      author_id: profile.id, content: newPost, category: 'geral',
    }).select('*, author:profiles(*)').single()
    if (data) setPosts(prev => [data as Post, ...prev])
    setNewPost('')
    setPosting(false)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main feed */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-white text-2xl font-extrabold">Feed da Comunidade</h1>
            <div className="flex items-center gap-2 text-primary text-sm font-semibold">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              {posts.length} posts
            </div>
          </div>

          {/* New post */}
          {profile && (
            <form onSubmit={handlePost} className="bg-white/4 border border-white/10 rounded-2xl p-5">
              <textarea
                value={newPost} onChange={e => setNewPost(e.target.value)} rows={3}
                placeholder="Compartilhe uma conquista, dúvida ou insight com o ecossistema…"
                className="w-full bg-transparent text-white placeholder-white/30 text-sm resize-none outline-none leading-relaxed"
              />
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/8">
                <div className="flex gap-2">
                  {['💡','🎉','❓','📊'].map(e => (
                    <button key={e} type="button" onClick={() => setNewPost(p => p + e)}
                      className="text-xl hover:scale-125 transition-transform">{e}</button>
                  ))}
                </div>
                <button type="submit" disabled={posting || !newPost.trim()}
                  className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-sm font-bold rounded-xl px-5 py-2 transition-colors">
                  {posting ? 'Publicando…' : 'Publicar'}
                </button>
              </div>
            </form>
          )}

          {/* Posts */}
          {posts.map(post => (
            <div key={post.id} className={`bg-white/4 border rounded-2xl p-5 transition-all hover:border-white/20 ${post.is_success_story ? 'border-yellow-500/30 bg-yellow-500/4' : 'border-white/10'}`}>
              {post.is_success_story && (
                <div className="flex items-center gap-2 mb-3 text-yellow-400 text-xs font-bold uppercase tracking-wider">
                  🏆 Success Story
                </div>
              )}
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                  {post.author?.full_name?.[0] || '?'}
                </div>
                <div>
                  <div className="text-white font-bold text-sm">{post.author?.full_name || 'Anônimo'}</div>
                  <div className="text-white/30 text-xs">{new Date(post.created_at).toLocaleString('pt-BR', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
                </div>
              </div>
              <p className="text-white/80 text-sm leading-relaxed">{post.content}</p>
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/8">
                <div className="flex items-center gap-1.5">
                  {['🔥','🚀','💜','👍'].map(emoji => (
                    <button key={emoji} className="text-base hover:scale-125 transition-transform">{emoji}</button>
                  ))}
                  <span className="text-white/30 text-xs ml-1">{post.reactions.length}</span>
                </div>
                <button className="text-white/40 hover:text-white/70 text-xs transition-colors">
                  💬 {post.comments_count} comentários
                </button>
                <span className="ml-auto text-yellow-400/70 text-xs">+{post.points_awarded} pts</span>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Points */}
          {profile && (
            <div className="bg-white/4 border border-white/10 rounded-2xl p-5">
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-3">Seus Pontos</div>
              <div className="text-white text-3xl font-extrabold">⭐ {(profile.points || 0).toLocaleString('pt-BR')}</div>
              <p className="text-white/40 text-xs mt-2">Ganhe pontos publicando e comentando</p>
            </div>
          )}

          {/* Leaderboard */}
          <div className="bg-white/4 border border-white/10 rounded-2xl p-5">
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-4">🏆 Ranking da Semana</div>
            <div className="flex flex-col gap-3">
              {LEADERBOARD.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg w-6 text-center">{m.badge}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-semibold truncate">{m.name}</div>
                    <div className="text-white/30 text-xs capitalize">{m.role}</div>
                  </div>
                  <span className="text-primary text-sm font-bold">{m.points}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Events */}
          <div className="bg-white/4 border border-white/10 rounded-2xl p-5">
            <div className="text-white/50 text-xs font-bold uppercase tracking-wider mb-4">📅 Próximos Eventos</div>
            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <div className="bg-primary/15 border border-primary/25 rounded-xl p-2 text-center min-w-[44px]">
                  <div className="text-primary font-extrabold text-sm">24</div>
                  <div className="text-primary/60 text-xs">ABR</div>
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">Webinar: Fundraising B2B</div>
                  <div className="text-white/40 text-xs">19h · Online</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="bg-primary/15 border border-primary/25 rounded-xl p-2 text-center min-w-[44px]">
                  <div className="text-primary font-extrabold text-sm">02</div>
                  <div className="text-primary/60 text-xs">MAI</div>
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">Speed Dating Founders</div>
                  <div className="text-white/40 text-xs">Brasília · Presencial</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
