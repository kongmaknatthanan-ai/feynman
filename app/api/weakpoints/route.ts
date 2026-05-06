// ================================================================
// app/api/weakpoints/route.ts
// GET    /api/weakpoints?userId=   — list active weak points
// POST   /api/weakpoints           — upsert a weak point
// DELETE /api/weakpoints           — resolve (mark as fixed)
// ================================================================

import { NextRequest, NextResponse } from 'next/server'
import { getWeakPoints, upsertWeakPoint, resolveWeakPoint } from '@/lib/store'
import type { SubjectSlug } from '@/types'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId') || 'default'
  const wps    = await getWeakPoints(userId)
  return NextResponse.json({ weakPoints: wps, total: wps.length })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      userId = 'default',
      subject,
      lessonId,
      chapterId,
      questionText,
      topic,
      reason,
    } = body

    const wp = await upsertWeakPoint({
      userId,
      subject: subject as SubjectSlug,
      lessonId: lessonId || '',
      chapterId: chapterId || '',
      questionText: questionText || topic || '',
      topic: topic || questionText || '',
      reason,
    })

    return NextResponse.json({ success: true, weakPoint: wp })
  } catch (err: any) {
    console.error('[/api/weakpoints POST] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json()
    const { ids = [] }: { ids: string[] } = body
    await Promise.all(ids.map(resolveWeakPoint))
    return NextResponse.json({ success: true, resolved: ids.length })
  } catch (err: any) {
    console.error('[/api/weakpoints DELETE] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
