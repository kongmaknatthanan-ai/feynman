// ================================================================
// app/api/user/route.ts
// GET  /api/user?userId=   — get user + dashboard stats
// POST /api/user           — create / update user
// ================================================================

import { NextRequest, NextResponse } from 'next/server'
import { getOrCreateUser, getDashboardStats, updateUserXP } from '@/lib/store'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId') || 'default'

  const [user, stats] = await Promise.all([
    getOrCreateUser(userId),
    getDashboardStats(userId),
  ])

  return NextResponse.json({ user, stats })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId = 'default', name, xpToAdd } = body

    const user = await getOrCreateUser(userId, name)

    if (xpToAdd && xpToAdd > 0) {
      const updated = await updateUserXP(userId, xpToAdd)
      return NextResponse.json({ success: true, user: updated })
    }

    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('[/api/user] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
