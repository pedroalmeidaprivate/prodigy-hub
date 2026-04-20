import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase-server'

export async function POST(request: NextRequest) {
  try {
    const { email, role, name } = await request.json()

    if (!email || !role) {
      return NextResponse.json({ error: 'email and role are required' }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const { error } = await supabase
      .from('waitlist')
      .insert({ email: email.toLowerCase(), role, name: name || null })

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ ok: true, message: 'already_registered' })
      }
      throw error
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Waitlist error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  const supabase = createSupabaseAdmin()
  const { count } = await supabase.from('waitlist').select('*', { count: 'exact', head: true })
  return NextResponse.json({ count: count || 0 })
}
